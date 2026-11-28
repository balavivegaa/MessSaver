/* ==========================================================================
   MessSaver — Initial Seed Data (Clearly Marked Demo Baseline)
   ========================================================================== */

(function () {
  const todayStr = new Date().toISOString().slice(0, 10);

  function getUpcomingWeekDates() {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = [];
    const now = new Date();
    // Build a 7-day rolling calendar starting from Monday of current week
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);

    const menus = [
      {
        breakfast: 'Masala Dosa, Sambar & Coconut Chutney',
        lunch: 'Rajma Chawal, Jeera Aloo, Cucumber Raita',
        dinner: 'Phulka, Paneer Butter Masala, Dal Fry'
      },
      {
        breakfast: 'Aloo Paratha, Curd & Mint Chutney',
        lunch: 'Chole, Steamed Rice, Roti, Boondi Raita',
        dinner: 'Veg Pulao, Mixed Veg Curry, Moong Dal'
      },
      {
        breakfast: 'Idli Vada, Sambar & Tomato Chutney',
        lunch: 'Kadhi Pakora, Rice, Bhindi Masala, Chapati',
        dinner: 'Chapati, Dal Makhani, Aloo Gobhi, Salad'
      },
      {
        breakfast: 'Poha, Sprouts Salad & Banana',
        lunch: 'Veg Biryani, Mirchi Ka Salan, Raita',
        dinner: 'Roti, Chana Masala, Jeera Rice, Green Salad'
      },
      {
        breakfast: 'Upma, Medu Vada & Filter Coffee',
        lunch: 'Sambar Rice, Rasam, Cabbage Poriyal, Curd',
        dinner: 'Palak Paneer, Butter Roti, Dal Tadka'
      },
      {
        breakfast: 'Chole Bhature & Sweet Lassi',
        lunch: 'Special Thali: Dal, Rice, Roti, Veg Kofta',
        dinner: 'Veg Hakka Noodles, Manchurian & Fried Rice'
      },
      {
        breakfast: 'Paneer Sandwich, Boiled Eggs / Fruit Bowl',
        lunch: 'Sunday Feast: Pulao, Shahi Paneer, Gulab Jamun',
        dinner: 'Light Khichdi, Kadhi, Roasted Papad'
      }
    ];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      result.push({
        date: iso,
        dayName: days[d.getDay()],
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        isToday: iso === todayStr,
        meals: menus[i]
      });
    }
    return result;
  }

  window.MESS_SEED_DATA = {
    todayDate: todayStr,
    hostelName: 'GreenValley Hostel Mess — Block A & B',
    totalRegisteredStudents: 420,
    demoImpactBaseline: {
      mealsPlanned: 14820,
      foodWasteReducedKg: 1840,
      foodSharedKg: 1120,
      peopleSupported: 2940,
      waterSavedLiters: 1840000, // estimated ~1000L per kg food saved
      moneySavedInr: 239200 // estimated ~₹130 per kg
    },
    mealsConfig: {
      breakfast: {
        id: 'breakfast',
        name: 'Breakfast',
        emoji: '🥣',
        servingTime: '7:30 AM – 9:30 AM',
        defaultDeadline: '21:30', // customizable in demo
        deadlineLabel: 'Closes 9:30 PM (night before) · Demo Open',
        isOpenForDemo: true,
        menu: 'Masala Dosa, Sambar, Coconut Chutney & Milk/Tea',
        baselineEatVotes: 312,
        baselineSkipVotes: 74,
        traditionalPrepKg: 155,
        perPlateKg: 0.35
      },
      lunch: {
        id: 'lunch',
        name: 'Lunch',
        emoji: '🍛',
        servingTime: '12:30 PM – 2:30 PM',
        defaultDeadline: '10:30',
        deadlineLabel: 'Closes 10:30 AM today',
        isOpenForDemo: true,
        menu: 'Rajma Chawal, Jeera Aloo, Chapati & Boondi Raita',
        baselineEatVotes: 348,
        baselineSkipVotes: 56,
        traditionalPrepKg: 210,
        perPlateKg: 0.48
      },
      dinner: {
        id: 'dinner',
        name: 'Dinner',
        emoji: '🍲',
        servingTime: '7:30 PM – 9:30 PM',
        defaultDeadline: '17:00',
        deadlineLabel: 'Closes 5:00 PM today',
        isOpenForDemo: true,
        menu: 'Phulka, Paneer Butter Masala, Dal Tadka & Steamed Rice',
        baselineEatVotes: 326,
        baselineSkipVotes: 68,
        traditionalPrepKg: 190,
        perPlateKg: 0.44
      }
    },
    weeklyCalendar: getUpcomingWeekDates(),
    weeklyTrend: [
      { day: 'Mon', expected: 335, traditional: 420, wasteKg: 14, savedKg: 38 },
      { day: 'Tue', expected: 318, traditional: 420, wasteKg: 11, savedKg: 44 },
      { day: 'Wed', expected: 350, traditional: 420, wasteKg: 9, savedKg: 32 },
      { day: 'Thu', expected: 295, traditional: 420, wasteKg: 8, savedKg: 54 },
      { day: 'Fri', expected: 310, traditional: 420, wasteKg: 10, savedKg: 48 },
      { day: 'Sat', expected: 274, traditional: 420, wasteKg: 7, savedKg: 62 },
      { day: 'Sun', expected: 342, traditional: 420, wasteKg: 6, savedKg: 41 }
    ],
    demoUsers: [
      {
        id: 'stu-101',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@college.edu',
        role: 'student',
        org: 'Block B · Room 204',
        studentHistory: {
          mealsParticipated: 42,
          mealsSkipped: 14
        }
      },
      {
        id: 'staff-201',
        name: 'Rajesh Kumar',
        email: 'rajesh.mess@college.edu',
        role: 'staff',
        org: 'Head Mess Supervisor · Block A & B'
      },
      {
        id: 'ngo-301',
        name: 'HopeCare Orphanage',
        email: 'pickup@hopecare.org',
        role: 'ngo',
        org: 'Verified NGO Partner · 2.1 km away'
      }
    ],
    initialWasteLogs: [
      {
        id: 'wl-1',
        date: todayStr,
        mealId: 'breakfast',
        mealName: 'Breakfast',
        preparedKg: 122,
        consumedKg: 114,
        leftoverKg: 8,
        condition: 'edible',
        items: 'Idli, Vada & Sambar',
        recordedBy: 'Rajesh Kumar',
        timestamp: '10:05 AM',
        alertPublished: true
      },
      {
        id: 'wl-2',
        date: 'Yesterday',
        mealId: 'dinner',
        mealName: 'Dinner',
        preparedKg: 158,
        consumedKg: 138,
        leftoverKg: 20,
        condition: 'edible',
        items: 'Veg Pulao, Dal Fry & Chapati',
        recordedBy: 'Rajesh Kumar',
        timestamp: '9:50 PM',
        alertPublished: true
      },
      {
        id: 'wl-3',
        date: 'Yesterday',
        mealId: 'lunch',
        mealName: 'Lunch',
        preparedKg: 174,
        consumedKg: 168,
        leftoverKg: 6,
        condition: 'inedible',
        items: 'Plate scraps (composted)',
        recordedBy: 'Rajesh Kumar',
        timestamp: '2:45 PM',
        alertPublished: false
      }
    ],
    initialSurplusAlerts: [
      {
        id: 'sa-101',
        hostel: 'GreenValley Hostel Mess — Block A & B',
        mealName: 'Lunch Surplus',
        foodItems: 'Steamed Rice, Rajma Masala & 45 Chapatis (Hygienic Steel Containers)',
        quantityKg: 18,
        servingsEst: 45,
        safeUntil: '4:30 PM Today',
        pickupPoint: 'Mess Loading Gate 2',
        distanceKm: '2.1 km',
        hygieneVerified: true,
        status: 'available',
        claimedBy: null,
        pickupCode: 'MS-4829',
        peopleFed: 0,
        createdAt: '2:15 PM'
      },
      {
        id: 'sa-102',
        hostel: 'GreenValley Hostel Mess — Block A & B',
        mealName: 'Breakfast Surplus',
        foodItems: 'Hot Idli (60 pcs) & Sambar',
        quantityKg: 8,
        servingsEst: 22,
        safeUntil: '11:30 AM Today',
        pickupPoint: 'Mess Loading Gate 2',
        distanceKm: '2.1 km',
        hygieneVerified: true,
        status: 'claimed',
        claimedBy: 'HopeCare Orphanage',
        pickupCode: 'MS-3194',
        peopleFed: 0,
        createdAt: '10:10 AM'
      },
      {
        id: 'sa-103',
        hostel: 'GreenValley Hostel Mess — Block A & B',
        mealName: 'Yesterday Dinner',
        foodItems: 'Veg Pulao, Dal Fry & 50 Chapatis',
        quantityKg: 20,
        servingsEst: 52,
        safeUntil: '11:15 PM Yesterday',
        pickupPoint: 'Mess Loading Gate 2',
        distanceKm: '2.1 km',
        hygieneVerified: true,
        status: 'picked_up',
        claimedBy: 'HopeCare Orphanage',
        pickupCode: 'MS-9042',
        peopleFed: 52,
        createdAt: 'Yesterday, 9:52 PM'
      }
    ]
  };
})();
