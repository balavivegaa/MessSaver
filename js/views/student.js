/* ==========================================================================
   MessSaver — Student Dashboard View
   ========================================================================== */

window.MessViews = window.MessViews || {};

window.MessViews.renderStudentDashboard = function () {
  const store = window.MessStore;
  const state = store.getState();
  const user = state.currentUser;
  const meals = ['breakfast', 'lunch', 'dinner'];

  // Compute student's today voting status
  let votedTodayCount = 0;
  let totalTurnoutSum = 0;
  meals.forEach((m) => {
    if (store.getStudentVote(user.id, m, state.todayDate)) {
      votedTodayCount += 1;
    }
    totalTurnoutSum += store.getMealVoteCounts(m).participationPct;
  });

  const avgParticipationPct = Math.round(totalTurnoutSum / 3);
  const lunchCounts = store.getMealVoteCounts('lunch');

  // Student personal impact (baseline history + session votes)
  const sessionVotes = Object.values(state.studentVotes).filter((v) => v.studentId === user.id);
  const sessionEat = sessionVotes.filter((v) => v.choice === 'eat').length;
  const sessionSkip = sessionVotes.filter((v) => v.choice === 'skip').length;

  const baseHist = user.studentHistory || { mealsParticipated: 14, mealsSkipped: 5 };
  const totalParticipated = baseHist.mealsParticipated + sessionEat;
  const totalSkipped = baseHist.mealsSkipped + sessionSkip;
  // Estimated ~0.38 kg food saved per accurate skip notification + ~0.12 kg per accurate eat confirmation
  const estFoodSavedKg = (totalSkipped * 0.38 + totalParticipated * 0.12).toFixed(1);

  const activeTab = state.activeTab || 'overview';

  return `
    <div class="dashboard-shell">
      <div class="container">
        <div class="dashboard-header">
          <div>
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
              <span class="badge badge-green">Student Portal</span>
              <span class="badge badge-neutral">${user.org}</span>
            </div>
            <h1 class="dashboard-title">Welcome back, ${user.name}</h1>
            <p class="dashboard-subtitle">${state.hostelName} · Vote before meal deadlines so the kitchen cooks just right.</p>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" data-action="switch-role-modal">Switch Role</button>
            <button class="btn btn-ghost btn-sm" data-action="reset-demo">Reset Demo</button>
          </div>
        </div>

        <!-- Tabs -->
        <div class="dashboard-tabs" role="tablist">
          <button class="tab-btn ${activeTab === 'overview' ? 'active' : ''}" data-action="set-tab" data-tab="overview">
            🍽️ Today's Meal Voting
          </button>
          <button class="tab-btn ${activeTab === 'calendar' ? 'active' : ''}" data-action="set-tab" data-tab="calendar">
            📅 Weekly Meal Calendar
          </button>
          <button class="tab-btn ${activeTab === 'impact' ? 'active' : ''}" data-action="set-tab" data-tab="impact">
            🌱 My Sustainability Impact
          </button>
        </div>

        <!-- Overview KPIs -->
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Today's Meals</span>
              <span class="badge badge-green">3 Scheduled</span>
            </div>
            <div class="kpi-value">${votedTodayCount} / 3 Voted</div>
            <div class="kpi-foot">${votedTodayCount === 3 ? 'All meals confirmed today!' : 'Tap Eat or Skip below'}</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Total Students Voting</span>
              <span class="badge badge-lime">Live</span>
            </div>
            <div class="kpi-value">${lunchCounts.totalVoted} / ${state.totalRegisteredStudents}</div>
            <div class="kpi-foot">Hostel turnout for Lunch today</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Meal Participation</span>
              <span class="badge badge-blue">Avg Today</span>
            </div>
            <div class="kpi-value">${avgParticipationPct}%</div>
            <div class="kpi-foot">Across Breakfast, Lunch &amp; Dinner</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Est. Food Saved</span>
              <span class="badge badge-green">Estimated</span>
            </div>
            <div class="kpi-value">${estFoodSavedKg} kg</div>
            <div class="kpi-foot">From ${totalSkipped} skips &amp; ${totalParticipated} confirmed meals</div>
          </div>
        </div>

        ${activeTab === 'overview' ? renderVotingSection(state, user, meals, store) : ''}
        ${activeTab === 'calendar' ? renderCalendarSection(state, user, store) : ''}
        ${activeTab === 'impact' ? renderStudentImpactSection(totalParticipated, totalSkipped, estFoodSavedKg, avgParticipationPct) : ''}
      </div>
    </div>
  `;
};

function renderVotingSection(state, user, meals, store) {
  const cardsHtml = meals.map((mealId) => {
    const meal = state.mealsConfig[mealId];
    const counts = store.getMealVoteCounts(mealId);
    const vote = store.getStudentVote(user.id, mealId, state.todayDate);
    const eatPct = counts.totalVoted ? Math.round((counts.eat / counts.totalVoted) * 100) : 50;
    const skipPct = 100 - eatPct;

    let statusBadge = '<span class="badge badge-amber">Vote Pending</span>';
    let cardClass = '';
    if (vote && vote.choice === 'eat') {
      statusBadge = `<span class="badge badge-green">✓ Confirmed: Will Eat (${vote.updatedAt})</span>`;
      cardClass = 'voted-eat';
    } else if (vote && vote.choice === 'skip') {
      statusBadge = `<span class="badge badge-neutral">🚫 Confirmed: Will Skip (${vote.updatedAt})</span>`;
      cardClass = 'voted-skip';
    }

    return `
      <div class="meal-card ${cardClass}">
        <div class="meal-card-header">
          <div>
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-size:1.35rem;">${meal.emoji}</span>
              <h3 style="font-size:1.18rem;">${meal.name}</h3>
            </div>
            <p style="font-size:0.82rem; color:var(--text-subtle); margin-top:2px;">
              Serving: ${meal.servingTime}
            </p>
          </div>
          ${meal.isOpenForDemo
            ? '<span class="badge badge-lime">Voting Open</span>'
            : '<span class="badge badge-red">Voting Closed</span>'}
        </div>

        <div class="meal-menu-box">
          <strong style="color:var(--text);">Menu:</strong> ${meal.menu}
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px; font-size:0.82rem;">
          <span style="display:inline-flex; align-items:center; gap:5px; color:var(--text-muted);">
            ${MessIcons.clock} ${meal.deadlineLabel}
          </span>
          ${statusBadge}
        </div>

        <div>
          <div style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:600; margin-bottom:6px;">
            <span style="color:var(--primary);">🍽️ Eat: ${counts.eat} (${eatPct}%)</span>
            <span style="color:var(--text-subtle);">🚫 Skip: ${counts.skip} (${skipPct}%)</span>
          </div>
          <div class="vote-progress-bar">
            <div class="vote-progress-eat" style="width:${eatPct}%"></div>
            <div class="vote-progress-skip" style="width:${skipPct}%"></div>
          </div>
          <div style="font-size:0.76rem; color:var(--text-subtle); margin-top:4px;">
            Total votes: <strong>${counts.totalVoted}</strong> · ${counts.pending} students yet to vote
          </div>
        </div>

        <div class="vote-actions">
          <button
            class="vote-btn vote-btn-eat ${vote && vote.choice === 'eat' ? 'selected' : ''}"
            data-action="cast-vote"
            data-meal="${mealId}"
            data-choice="eat"
            ${!meal.isOpenForDemo ? 'disabled' : ''}
          >
            🍽️ I Will Eat
          </button>
          <button
            class="vote-btn vote-btn-skip ${vote && vote.choice === 'skip' ? 'selected' : ''}"
            data-action="cast-vote"
            data-meal="${mealId}"
            data-choice="skip"
            ${!meal.isOpenForDemo ? 'disabled' : ''}
          >
            🚫 I Will Skip
          </button>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="callout" style="margin-bottom:20px;">
      <span>🛡️</span>
      <div>
        <strong>Duplicate-Vote Protection Active:</strong> Each student gets one vote per meal per day. You can freely switch between <em>I Will Eat</em> and <em>I Will Skip</em> until the meal's voting deadline closes.
      </div>
    </div>

    <div class="cards-grid-3" style="margin-bottom:28px;">
      ${cardsHtml}
    </div>

    <div class="chart-card">
      <div class="chart-header">
        <div>
          <h3 style="font-size:1.08rem;">Weekly Hostel Meal Participation Trend</h3>
          <p style="font-size:0.84rem; color:var(--text-muted);">Expected demand from student votes vs traditional flat capacity (420)</p>
        </div>
        <span class="badge badge-green">Demo + Live</span>
      </div>
      ${MessCharts.renderWeeklyBarChart(state.weeklyTrend, 'demand')}
    </div>
  `;
}

function renderCalendarSection(state, user, store) {
  const cols = state.weeklyCalendar.map((day) => {
    const mealTypes = [
      { id: 'breakfast', label: 'Breakfast', menu: day.meals.breakfast },
      { id: 'lunch', label: 'Lunch', menu: day.meals.lunch },
      { id: 'dinner', label: 'Dinner', menu: day.meals.dinner }
    ];

    const chips = mealTypes.map((m) => {
      const vote = store.getStudentVote(user.id, m.id, day.date);
      const statusText = vote
        ? (vote.choice === 'eat' ? '🍽️ Eating' : '🚫 Skipping')
        : '⏳ Not voted';
      const badgeClass = vote
        ? (vote.choice === 'eat' ? 'badge-green' : 'badge-neutral')
        : 'badge-amber';

      return `
        <div class="calendar-meal-chip">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; margin-bottom:4px;">
            <strong style="font-size:0.78rem;">${m.label}</strong>
            <span class="badge ${badgeClass}" style="padding:2px 6px; font-size:0.68rem;">${statusText}</span>
          </div>
          <div style="color:var(--text-muted); font-size:0.75rem; line-height:1.35; margin-bottom:6px;">
            ${m.menu}
          </div>
          <div style="display:flex; gap:5px;">
            <button class="btn btn-outline btn-sm" style="padding:3px 7px; font-size:0.7rem; flex:1;"
              data-action="cast-vote" data-meal="${m.id}" data-choice="eat" data-date="${day.date}">
              Eat
            </button>
            <button class="btn btn-outline btn-sm" style="padding:3px 7px; font-size:0.7rem; flex:1;"
              data-action="cast-vote" data-meal="${m.id}" data-choice="skip" data-date="${day.date}">
              Skip
            </button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="calendar-day-col ${day.isToday ? 'today' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-size:0.9rem;">${day.dayName}</strong>
          <span style="font-size:0.76rem; color:var(--text-subtle);">${day.isToday ? 'Today' : day.label}</span>
        </div>
        ${chips}
      </div>
    `;
  }).join('');

  return `
    <div class="card">
      <div class="chart-header">
        <div>
          <h3 style="font-size:1.15rem;">Weekly Meal Calendar</h3>
          <p style="font-size:0.86rem; color:var(--text-muted);">
            Plan your week ahead! Tap <strong>Eat</strong> or <strong>Skip</strong> on any day to pre-register your attendance.
          </p>
        </div>
        <span class="badge badge-green">7-Day Menu</span>
      </div>
      <div class="calendar-grid">${cols}</div>
    </div>
  `;
}

function renderStudentImpactSection(totalParticipated, totalSkipped, estFoodSavedKg, avgParticipationPct) {
  const estCo2 = (Number(estFoodSavedKg) * 2.5).toFixed(1);
  const estWaterL = Math.round(Number(estFoodSavedKg) * 1000).toLocaleString();

  return `
    <div class="cards-grid-2">
      <div class="card">
        <div class="chart-header">
          <div>
            <h3 style="font-size:1.12rem;">Your Participation &amp; Waste Prevention</h3>
            <p style="font-size:0.84rem; color:var(--text-muted);">All food-saved &amp; environmental equivalents are estimates.</p>
          </div>
          <span class="badge badge-lime">Estimated Metrics</span>
        </div>

        <div style="display:flex; align-items:center; gap:24px; flex-wrap:wrap; margin-top:10px;">
          ${MessCharts.renderDonutGauge(avgParticipationPct, 'Hostel Participation', 'Turnout', '#22C55E')}
          <div style="flex:1; min-width:200px; display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border); padding-bottom:8px;">
              <span style="color:var(--text-muted);">Meals Participated In</span>
              <strong>${totalParticipated} meals</strong>
            </div>
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border); padding-bottom:8px;">
              <span style="color:var(--text-muted);">Meals Skipped (Notified Early)</span>
              <strong>${totalSkipped} meals</strong>
            </div>
            <div style="display:flex; justify-content:space-between;">
              <span style="color:var(--text-muted);">Estimated Food Saved</span>
              <strong style="color:var(--primary);">${estFoodSavedKg} kg (Est.)</strong>
            </div>
          </div>
        </div>
      </div>

      <div class="card" style="background:var(--mint-soft); border-color:#BBF7D0;">
        <span class="badge badge-green" style="margin-bottom:12px;">Why Every Vote Counts</span>
        <h3 class="card-title">Your Personal Eco-Footprint (Estimated)</h3>
        <p class="card-text" style="margin-bottom:16px;">
          By telling the kitchen before you skip a meal, you prevent raw ingredients from being over-cooked and discarded.
        </p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div style="background:#fff; padding:14px; border-radius:12px; border:1px solid var(--border);">
            <div style="font-size:0.78rem; color:var(--text-subtle);">Est. CO₂ Prevented</div>
            <div style="font-size:1.4rem; font-weight:800; color:var(--primary-dark);">${estCo2} kg</div>
          </div>
          <div style="background:#fff; padding:14px; border-radius:12px; border:1px solid var(--border);">
            <div style="font-size:0.78rem; color:var(--text-subtle);">Est. Water Conserved</div>
            <div style="font-size:1.4rem; font-weight:800; color:#0369A1;">${estWaterL} L</div>
          </div>
        </div>
      </div>
    </div>
  `;
}
