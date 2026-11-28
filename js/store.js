/* ==========================================================================
   MessSaver — Reactive State Store with LocalStorage Persistence
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'messsaver_state_v1';
  const listeners = new Set();

  function cloneSeed() {
    const seed = JSON.parse(JSON.stringify(window.MESS_SEED_DATA));
    return {
      currentUser: null,
      users: seed.demoUsers,
      todayDate: seed.todayDate,
      hostelName: seed.hostelName,
      totalRegisteredStudents: seed.totalRegisteredStudents,
      demoImpactBaseline: seed.demoImpactBaseline,
      mealsConfig: seed.mealsConfig,
      weeklyCalendar: seed.weeklyCalendar,
      weeklyTrend: seed.weeklyTrend,
      // Votes keyed by `${studentId}_${date}_${mealId}` to prevent duplicate votes
      studentVotes: {
        [`stu-101_${seed.todayDate}_breakfast`]: {
          studentId: 'stu-101',
          date: seed.todayDate,
          mealId: 'breakfast',
          choice: 'eat',
          updatedAt: '8:10 PM (Last Night)'
        }
      },
      // Calendar future/past vote preview keyed by `${studentId}_${date}_${mealId}`
      wasteLogs: seed.initialWasteLogs,
      surplusAlerts: seed.initialSurplusAlerts,
      activeTab: 'overview'
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneSeed();
      const parsed = JSON.parse(raw);
      // Ensure date stays current if opened on a new day
      if (!parsed || !parsed.mealsConfig) return cloneSeed();
      return parsed;
    } catch (e) {
      return cloneSeed();
    }
  }

  let state = loadState();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors cleanly
    }
  }

  function notify() {
    persist();
    listeners.forEach((fn) => fn(state));
  }

  window.MessStore = {
    getState() {
      return state;
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    resetDemoData() {
      const preservedUser = state.currentUser;
      state = cloneSeed();
      if (preservedUser) {
        const matched = state.users.find((u) => u.role === preservedUser.role);
        state.currentUser = matched || preservedUser;
      }
      notify();
    },

    setActiveTab(tab) {
      state.activeTab = tab;
      notify();
    },

    loginAsDemo(role) {
      const user = state.users.find((u) => u.role === role);
      if (!user) return null;
      state.currentUser = user;
      state.activeTab = 'overview';
      notify();
      return user;
    },

    loginOrRegister({ name, email, role, org }) {
      const cleanEmail = (email || '').trim().toLowerCase();
      let existing = state.users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.role === role
      );
      if (!existing) {
        existing = {
          id: `${role}-${Date.now().toString().slice(-5)}`,
          name: (name || 'Campus Member').trim(),
          email: cleanEmail || `${role}@messsaver.demo`,
          role,
          org: (org || (role === 'student' ? 'Hostel Block A' : role === 'staff' ? 'Mess Committee' : 'Community NGO')).trim(),
          studentHistory: role === 'student' ? { mealsParticipated: 12, mealsSkipped: 4 } : undefined
        };
        state.users.push(existing);
      }
      state.currentUser = existing;
      state.activeTab = 'overview';
      notify();
      return existing;
    },

    logout() {
      state.currentUser = null;
      state.activeTab = 'overview';
      notify();
    },

    // Duplicate-safe student meal voting for any date & meal
    castMealVote(mealId, choice, targetDate) {
      const user = state.currentUser;
      if (!user || user.role !== 'student') {
        return { ok: false, message: 'Please log in as a Student to vote.' };
      }
      const date = targetDate || state.todayDate;
      const meal = state.mealsConfig[mealId];
      if (!meal) return { ok: false, message: 'Meal not found.' };

      if (date === state.todayDate && !meal.isOpenForDemo) {
        return { ok: false, message: `Voting for ${meal.name} is closed.` };
      }

      const key = `${user.id}_${date}_${mealId}`;
      const previous = state.studentVotes[key];
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (previous && previous.choice === choice) {
        return {
          ok: true,
          unchanged: true,
          message: `Your vote ("${choice === 'eat' ? 'I Will Eat' : 'I Will Skip'}") for ${meal.name} is already recorded — duplicate votes are prevented.`
        };
      }

      state.studentVotes[key] = {
        studentId: user.id,
        date,
        mealId,
        choice,
        updatedAt: nowTime
      };

      notify();
      return {
        ok: true,
        updated: Boolean(previous),
        message: previous
          ? `Vote updated to "${choice === 'eat' ? 'I Will Eat' : 'I Will Skip'}" for ${meal.name}.`
          : `Vote confirmed: "${choice === 'eat' ? 'I Will Eat' : 'I Will Skip'}" for ${meal.name}.`
      };
    },

    getStudentVote(studentId, mealId, targetDate) {
      const date = targetDate || state.todayDate;
      return state.studentVotes[`${studentId}_${date}_${mealId}`] || null;
    },

    // Computes total votes for a meal today combining hostel baseline + live session user votes
    getMealVoteCounts(mealId) {
      const meal = state.mealsConfig[mealId];
      let eat = meal.baselineEatVotes;
      let skip = meal.baselineSkipVotes;

      Object.values(state.studentVotes).forEach((v) => {
        if (v.date !== state.todayDate || v.mealId !== mealId) return;
        // stu-101 breakfast was already included in baseline; adjust cleanly for any changes
        if (v.studentId === 'stu-101' && mealId === 'breakfast') {
          if (v.choice === 'skip') {
            eat -= 1;
            skip += 1;
          }
        } else {
          if (v.choice === 'eat') eat += 1;
          if (v.choice === 'skip') skip += 1;
        }
      });

      const totalVoted = eat + skip;
      const participationPct = Math.round((totalVoted / state.totalRegisteredStudents) * 100);
      const recommendedPrepKg = Math.round(eat * meal.perPlateKg * 1.05);
      const savedVsTraditionalKg = Math.max(0, meal.traditionalPrepKg - recommendedPrepKg);

      return {
        eat,
        skip,
        pending: Math.max(0, state.totalRegisteredStudents - totalVoted),
        totalVoted,
        participationPct: Math.min(100, participationPct),
        recommendedPrepKg,
        savedVsTraditionalKg
      };
    },

    toggleMealDeadline(mealId) {
      const meal = state.mealsConfig[mealId];
      if (!meal) return;
      meal.isOpenForDemo = !meal.isOpenForDemo;
      notify();
    },

    recordWasteLog({ mealId, preparedKg, consumedKg, condition, items }) {
      const meal = state.mealsConfig[mealId];
      const prep = Math.max(0, Number(preparedKg) || 0);
      const cons = Math.min(prep, Math.max(0, Number(consumedKg) || 0));
      const leftover = Number((prep - cons).toFixed(1));
      const entry = {
        id: `wl-${Date.now().toString().slice(-5)}`,
        date: state.todayDate,
        mealId,
        mealName: meal ? meal.name : mealId,
        preparedKg: prep,
        consumedKg: cons,
        leftoverKg: leftover,
        condition,
        items: (items || '').trim() || `${meal ? meal.name : 'Meal'} items`,
        recordedBy: state.currentUser ? state.currentUser.name : 'Mess Staff',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        alertPublished: false
      };
      state.wasteLogs.unshift(entry);
      notify();
      return entry;
    },

    publishSurplusAlert({ mealName, foodItems, quantityKg, safeUntil, pickupPoint, wasteLogId }) {
      const qty = Math.max(1, Number(quantityKg) || 1);
      const servings = Math.round(qty * 2.5);
      const alert = {
        id: `sa-${Date.now().toString().slice(-5)}`,
        hostel: state.hostelName,
        mealName: (mealName || 'Surplus Meal').trim(),
        foodItems: (foodItems || 'Freshly cooked surplus meal').trim(),
        quantityKg: qty,
        servingsEst: servings,
        safeUntil: (safeUntil || 'Within 3 hours').trim(),
        pickupPoint: (pickupPoint || 'Mess Loading Gate 2').trim(),
        distanceKm: '2.1 km',
        hygieneVerified: true,
        status: 'available',
        claimedBy: null,
        pickupCode: `MS-${Math.floor(1000 + Math.random() * 9000)}`,
        peopleFed: 0,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      if (wasteLogId) {
        const log = state.wasteLogs.find((l) => l.id === wasteLogId);
        if (log) log.alertPublished = true;
      }
      state.surplusAlerts.unshift(alert);
      notify();
      return alert;
    },

    claimSurplusAlert(alertId) {
      const user = state.currentUser;
      const alert = state.surplusAlerts.find((a) => a.id === alertId);
      if (!alert) return { ok: false, message: 'Alert not found.' };
      if (alert.status !== 'available') {
        return { ok: false, message: `Already ${alert.status} by ${alert.claimedBy || 'another NGO'}.` };
      }
      alert.status = 'claimed';
      alert.claimedBy = user ? user.name : 'Verified NGO';
      notify();
      return { ok: true, alert };
    },

    markAlertPickedUp(alertId, peopleFed) {
      const alert = state.surplusAlerts.find((a) => a.id === alertId);
      if (!alert) return { ok: false, message: 'Alert not found.' };
      alert.status = 'picked_up';
      alert.peopleFed = Math.max(1, Number(peopleFed) || alert.servingsEst);
      notify();
      return { ok: true, alert };
    },

    getLiveImpactMetrics() {
      const base = state.demoImpactBaseline;
      const meals = ['breakfast', 'lunch', 'dinner'];
      let todayPlanned = 0;
      let todaySavedKg = 0;
      meals.forEach((m) => {
        const c = this.getMealVoteCounts(m);
        todayPlanned += c.eat;
        todaySavedKg += c.savedVsTraditionalKg;
      });

      const sessionPickedUpAlerts = state.surplusAlerts.filter((a) => a.status === 'picked_up');
      const extraSharedKg = sessionPickedUpAlerts.reduce((sum, a) => sum + (Number(a.quantityKg) || 0), 0) - 20;
      const extraPeople = sessionPickedUpAlerts.reduce((sum, a) => sum + (Number(a.peopleFed) || 0), 0) - 52;

      const foodWasteReducedKg = Math.max(base.foodWasteReducedKg, base.foodWasteReducedKg + Math.round(todaySavedKg * 0.25));
      const foodSharedKg = Math.max(base.foodSharedKg, base.foodSharedKg + Math.max(0, extraSharedKg));
      const peopleSupported = Math.max(base.peopleSupported, base.peopleSupported + Math.max(0, extraPeople));
      const mealsPlanned = base.mealsPlanned + Math.max(0, todayPlanned - 986);

      return {
        mealsPlanned,
        foodWasteReducedKg,
        foodSharedKg,
        peopleSupported,
        co2PreventedKg: Math.round(foodWasteReducedKg * 2.5),
        waterSavedLiters: foodWasteReducedKg * 1000,
        moneySavedInr: foodWasteReducedKg * 130
      };
    }
  };
})();
