/* ==========================================================================
   MessSaver — Mess Staff / Administrator Dashboard View
   ========================================================================== */

window.MessViews = window.MessViews || {};

window.MessViews.renderStaffDashboard = function () {
  const store = window.MessStore;
  const state = store.getState();
  const user = state.currentUser;
  const meals = ['breakfast', 'lunch', 'dinner'];

  let totalEatDemand = 0;
  let totalSkipDemand = 0;
  let totalSavedPrepKg = 0;
  let totalRecommendedKg = 0;

  const mealRows = meals.map((id) => {
    const meal = state.mealsConfig[id];
    const counts = store.getMealVoteCounts(id);
    totalEatDemand += counts.eat;
    totalSkipDemand += counts.skip;
    totalSavedPrepKg += counts.savedVsTraditionalKg;
    totalRecommendedKg += counts.recommendedPrepKg;

    return { meal, counts };
  });

  const lunchCounts = store.getMealVoteCounts('lunch');
  const activeAlertsCount = state.surplusAlerts.filter((a) => a.status === 'available').length;
  const activeTab = state.activeTab || 'overview';

  return `
    <div class="dashboard-shell">
      <div class="container">
        <div class="dashboard-header">
          <div>
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
              <span class="badge badge-lime">Mess Staff &amp; Admin Portal</span>
              <span class="badge badge-neutral">${user.org}</span>
            </div>
            <h1 class="dashboard-title">Kitchen Demand &amp; Waste Control</h1>
            <p class="dashboard-subtitle">${state.hostelName} · Cook to actual student votes, log leftovers, and dispatch edible surplus.</p>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" data-action="switch-role-modal">Switch Role</button>
            <button class="btn btn-ghost btn-sm" data-action="reset-demo">Reset Demo</button>
          </div>
        </div>

        <!-- Tabs -->
        <div class="dashboard-tabs" role="tablist">
          <button class="tab-btn ${activeTab === 'overview' ? 'active' : ''}" data-action="set-tab" data-tab="overview">
            📊 Meal Demand &amp; Prep
          </button>
          <button class="tab-btn ${activeTab === 'waste' ? 'active' : ''}" data-action="set-tab" data-tab="waste">
            ⚖️ Leftover &amp; Waste Logger
          </button>
          <button class="tab-btn ${activeTab === 'surplus' ? 'active' : ''}" data-action="set-tab" data-tab="surplus">
            🔔 Surplus Food Alerts (${activeAlertsCount} Live)
          </button>
        </div>

        <!-- KPIs -->
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Today's Expected Demand</span>
              <span class="badge badge-green">All 3 Meals</span>
            </div>
            <div class="kpi-value">${totalEatDemand.toLocaleString()} Plates</div>
            <div class="kpi-foot">${totalSkipDemand} meal skips prevented over-prep</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Students Voted (Lunch)</span>
              <span class="badge badge-blue">${lunchCounts.participationPct}% Turnout</span>
            </div>
            <div class="kpi-value">${lunchCounts.totalVoted} / ${state.totalRegisteredStudents}</div>
            <div class="kpi-foot">${lunchCounts.pending} pending votes</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Recommended Prep</span>
              <span class="badge badge-lime">Smart Target</span>
            </div>
            <div class="kpi-value">${totalRecommendedKg} kg</div>
            <div class="kpi-foot">Saves ~${totalSavedPrepKg} kg vs flat prep (est.)</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Active NGO Alerts</span>
              <span class="badge ${activeAlertsCount > 0 ? 'badge-amber' : 'badge-green'}">${activeAlertsCount} Open</span>
            </div>
            <div class="kpi-value">${state.surplusAlerts.length} Total</div>
            <div class="kpi-foot">${state.surplusAlerts.filter((a) => a.status === 'picked_up').length} completed pickups</div>
          </div>
        </div>

        ${activeTab === 'overview' ? renderStaffDemandTab(state, mealRows) : ''}
        ${activeTab === 'waste' ? renderStaffWasteTab(state) : ''}
        ${activeTab === 'surplus' ? renderStaffSurplusTab(state) : ''}
      </div>
    </div>
  `;
};

function renderStaffDemandTab(state, mealRows) {
  const rowsHtml = mealRows.map(({ meal, counts }) => `
    <tr>
      <td>
        <strong>${meal.emoji} ${meal.name}</strong>
        <div style="font-size:0.78rem; color:var(--text-subtle);">${meal.servingTime}</div>
      </td>
      <td style="max-width:220px; font-size:0.84rem; color:var(--text-muted);">${meal.menu}</td>
      <td><strong style="color:var(--primary); font-size:1rem;">${counts.eat}</strong> <span style="font-size:0.78rem; color:var(--text-subtle);">eating</span></td>
      <td>${counts.skip} <span style="font-size:0.78rem; color:var(--text-subtle);">skipped</span></td>
      <td>
        <strong>${counts.recommendedPrepKg} kg</strong>
        <div style="font-size:0.74rem; color:var(--primary);">-${counts.savedVsTraditionalKg} kg vs flat (${meal.traditionalPrepKg} kg)</div>
      </td>
      <td>
        <button
          class="btn btn-sm ${meal.isOpenForDemo ? 'btn-outline' : 'btn-danger-outline'}"
          data-action="toggle-deadline"
          data-meal="${meal.id}"
        >
          ${meal.isOpenForDemo ? '🔓 Open · Lock Now' : '🔒 Closed · Reopen'}
        </button>
      </td>
    </tr>
  `).join('');

  return `
    <div class="card" style="margin-bottom:24px;">
      <div class="chart-header">
        <div>
          <h3 style="font-size:1.12rem;">Today's Meal Demand &amp; Prep Schedule</h3>
          <p style="font-size:0.85rem; color:var(--text-muted);">Live counts update automatically as students cast or change votes. Toggle voting deadlines anytime.</p>
        </div>
        <span class="badge badge-green">Includes 5% safety buffer</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Meal</th>
              <th>Menu</th>
              <th>Expected Diners</th>
              <th>Skipped</th>
              <th>Recommended Prep</th>
              <th>Voting Deadline</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>

    <div class="cards-grid-2">
      <div class="chart-card">
        <div class="chart-header">
          <div>
            <h3 style="font-size:1.05rem;">Predicted Demand vs Traditional Prep</h3>
            <p style="font-size:0.82rem; color:var(--text-muted);">Headcount saved across the week (demo baseline)</p>
          </div>
        </div>
        ${MessCharts.renderWeeklyBarChart(state.weeklyTrend, 'demand')}
      </div>

      <div class="chart-card">
        <div class="chart-header">
          <div>
            <h3 style="font-size:1.05rem;">Leftover Waste vs Food Saved (kg)</h3>
            <p style="font-size:0.82rem; color:var(--text-muted);">Weekly kitchen waste reduction trajectory</p>
          </div>
        </div>
        ${MessCharts.renderWeeklyBarChart(state.weeklyTrend, 'waste')}
      </div>
    </div>
  `;
}

function renderStaffWasteTab(state) {
  const logsHtml = state.wasteLogs.map((log) => {
    const isEdible = log.condition === 'edible';
    return `
      <tr>
        <td>
          <strong>${log.mealName}</strong>
          <div style="font-size:0.75rem; color:var(--text-subtle);">${log.date} · ${log.timestamp}</div>
        </td>
        <td>${log.items}</td>
        <td>${log.preparedKg} kg</td>
        <td>${log.consumedKg} kg</td>
        <td><strong>${log.leftoverKg} kg</strong></td>
        <td>
          <span class="badge ${isEdible ? 'badge-green' : 'badge-amber'}">
            ${isEdible ? 'Edible Surplus' : 'Inedible / Compost'}
          </span>
        </td>
        <td>
          ${isEdible && !log.alertPublished && log.leftoverKg > 0
            ? `<button class="btn btn-secondary btn-sm" data-action="quick-alert-from-log" data-log-id="${log.id}">🔔 Broadcast to NGOs</button>`
            : log.alertPublished
              ? '<span class="badge badge-blue">✓ Alert Sent</span>'
              : '<span style="font-size:0.78rem; color:var(--text-subtle);">Composted</span>'
          }
        </td>
      </tr>
    `;
  }).join('');

  return `
    <div class="cards-grid-2" style="align-items:start;">
      <div class="card">
        <h3 class="card-title">Record Post-Meal Leftover Food</h3>
        <p class="card-text" style="margin-bottom:16px;">Log how much was cooked vs consumed. Edible surplus can be dispatched to NGOs in one click.</p>
        <form id="waste-log-form" class="form-grid">
          <div class="form-group">
            <label class="form-label" for="waste-meal">Meal</label>
            <select id="waste-meal" name="mealId" class="form-control" required>
              <option value="breakfast">Breakfast</option>
              <option value="lunch" selected>Lunch</option>
              <option value="dinner">Dinner</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="waste-condition">Food Condition</label>
            <select id="waste-condition" name="condition" class="form-control" required>
              <option value="edible">Edible Surplus (Safe for NGO)</option>
              <option value="inedible">Plate Waste / Inedible (Compost)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="waste-prep">Prepared Qty (kg)</label>
            <input id="waste-prep" name="preparedKg" type="number" min="1" step="0.5" value="165" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="waste-cons">Consumed Qty (kg)</label>
            <input id="waste-cons" name="consumedKg" type="number" min="0" step="0.5" value="150" class="form-control" required />
          </div>
          <div class="form-group full">
            <label class="form-label" for="waste-items">Food Items Description</label>
            <input id="waste-items" name="items" type="text" placeholder="e.g., Steamed Rice, Rajma Masala, 35 Chapatis" class="form-control" required />
          </div>
          <div class="form-group full">
            <button type="submit" class="btn btn-primary">Save Leftover Record</button>
          </div>
        </form>
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:12px;">Recent Kitchen Waste Logs</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Meal</th>
                <th>Items</th>
                <th>Prep</th>
                <th>Used</th>
                <th>Leftover</th>
                <th>Condition</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>${logsHtml}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderStaffSurplusTab(state) {
  const alertsHtml = state.surplusAlerts.map((a) => {
    const statusBadge = a.status === 'available'
      ? '<span class="badge badge-green">Available for NGOs</span>'
      : a.status === 'claimed'
        ? `<span class="badge badge-blue">Claimed by ${a.claimedBy}</span>`
        : `<span class="badge badge-lime">✓ Picked Up (${a.peopleFed} fed)</span>`;

    return `
      <div class="surplus-card ${a.status}">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
          <div>
            <strong>${a.mealName}</strong> · <span style="color:var(--primary); font-weight:700;">${a.quantityKg} kg (~${a.servingsEst} servings)</span>
            <div style="font-size:0.8rem; color:var(--text-subtle);">Posted ${a.createdAt} · Safe until ${a.safeUntil}</div>
          </div>
          ${statusBadge}
        </div>
        <p style="font-size:0.9rem; color:var(--text-muted);">${a.foodItems}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.8rem; color:var(--text-subtle);">
          <span>📍 ${a.pickupPoint}</span>
          <span>Pickup OTP: <strong>${a.pickupCode}</strong></span>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="cards-grid-2" style="align-items:start;">
      <div class="card">
        <h3 class="card-title">Publish New Surplus Food Alert</h3>
        <p class="card-text" style="margin-bottom:16px;">Notify verified nearby NGOs and orphanages immediately when hygienic surplus food is ready.</p>
        <form id="surplus-alert-form" class="form-grid">
          <div class="form-group">
            <label class="form-label" for="sa-meal">Meal Title</label>
            <input id="sa-meal" name="mealName" type="text" value="Dinner Surplus" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="sa-qty">Quantity (kg)</label>
            <input id="sa-qty" name="quantityKg" type="number" min="1" step="0.5" value="15" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="sa-safe">Safe-to-Eat Until</label>
            <input id="sa-safe" name="safeUntil" type="text" value="11:30 PM Today" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="sa-point">Pickup Location</label>
            <input id="sa-point" name="pickupPoint" type="text" value="Mess Loading Gate 2" class="form-control" required />
          </div>
          <div class="form-group full">
            <label class="form-label" for="sa-items">Food Items &amp; Packaging</label>
            <input id="sa-items" name="foodItems" type="text" placeholder="e.g., Veg Pulao, Dal Tadka & 40 Chapatis (sealed containers)" class="form-control" required />
          </div>
          <div class="form-group full">
            <label style="display:flex; align-items:center; gap:8px; font-size:0.84rem; color:var(--text-muted);">
              <input type="checkbox" checked required />
              I confirm this food is unserved, freshly cooked, and stored hygienically.
            </label>
          </div>
          <div class="form-group full">
            <button type="submit" class="btn btn-primary">🔔 Broadcast Surplus Alert</button>
          </div>
        </form>
      </div>

      <div style="display:flex; flex-direction:column; gap:14px;">
        <h3 style="font-size:1.1rem;">Published Surplus Alerts</h3>
        ${alertsHtml}
      </div>
    </div>
  `;
}
