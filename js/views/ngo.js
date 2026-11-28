/* ==========================================================================
   MessSaver — NGO / Orphanage Dashboard View
   ========================================================================== */

window.MessViews = window.MessViews || {};

window.MessViews.renderNgoDashboard = function () {
  const store = window.MessStore;
  const state = store.getState();
  const user = state.currentUser;

  const availableAlerts = state.surplusAlerts.filter((a) => a.status === 'available');
  const myClaims = state.surplusAlerts.filter((a) => a.status === 'claimed');
  const completedPickups = state.surplusAlerts.filter((a) => a.status === 'picked_up');

  const rescuedKg = completedPickups.reduce((s, a) => s + Number(a.quantityKg || 0), 0);
  const totalPeopleFed = completedPickups.reduce((s, a) => s + Number(a.peopleFed || 0), 0);
  const filterTab = state.activeTab || 'overview';

  let listToShow = state.surplusAlerts;
  if (filterTab === 'available') listToShow = availableAlerts;
  if (filterTab === 'claimed') listToShow = myClaims;
  if (filterTab === 'completed') listToShow = completedPickups;

  const cardsHtml = listToShow.length === 0
    ? `
      <div class="card" style="text-align:center; padding:42px 24px;">
        <div style="font-size:2rem; margin-bottom:10px;">🌿</div>
        <h3 class="card-title">No alerts in this filter right now</h3>
        <p class="card-text">Switch filters or check back after the next hostel meal service.</p>
      </div>
    `
    : listToShow.map((alert) => renderNgoAlertCard(alert)).join('');

  return `
    <div class="dashboard-shell">
      <div class="container">
        <div class="dashboard-header">
          <div>
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
              <span class="badge badge-blue">NGO / Orphanage Portal</span>
              <span class="badge badge-neutral">${user.org}</span>
            </div>
            <h1 class="dashboard-title">${user.name} — Surplus Food Rescue</h1>
            <p class="dashboard-subtitle">Claim verified edible surplus from nearby hostels and coordinate fast, safe pickup.</p>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" data-action="switch-role-modal">Switch Role</button>
            <button class="btn btn-ghost btn-sm" data-action="reset-demo">Reset Demo</button>
          </div>
        </div>

        <!-- KPIs -->
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Available Surplus Now</span>
              <span class="badge badge-green">Live Feed</span>
            </div>
            <div class="kpi-value">${availableAlerts.length} Alerts</div>
            <div class="kpi-foot">${availableAlerts.reduce((s, a) => s + Number(a.quantityKg || 0), 0)} kg ready for claim</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Active Claims</span>
              <span class="badge badge-blue">In Transit</span>
            </div>
            <div class="kpi-value">${myClaims.length} Pickups</div>
            <div class="kpi-foot">Confirm pickup once collected</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Food Rescued</span>
              <span class="badge badge-lime">Verified</span>
            </div>
            <div class="kpi-value">${rescuedKg} kg</div>
            <div class="kpi-foot">Across ${completedPickups.length} completed deliveries</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">People Supported</span>
              <span class="badge badge-green">Community</span>
            </div>
            <div class="kpi-value">${totalPeopleFed}</div>
            <div class="kpi-foot">Nutritious meals delivered</div>
          </div>
        </div>

        <!-- Filter Tabs -->
        <div class="dashboard-tabs">
          <button class="tab-btn ${filterTab === 'overview' ? 'active' : ''}" data-action="set-tab" data-tab="overview">
            All Alerts (${state.surplusAlerts.length})
          </button>
          <button class="tab-btn ${filterTab === 'available' ? 'active' : ''}" data-action="set-tab" data-tab="available">
            🟢 Available (${availableAlerts.length})
          </button>
          <button class="tab-btn ${filterTab === 'claimed' ? 'active' : ''}" data-action="set-tab" data-tab="claimed">
            🚚 My Claims (${myClaims.length})
          </button>
          <button class="tab-btn ${filterTab === 'completed' ? 'active' : ''}" data-action="set-tab" data-tab="completed">
            ✅ Completed (${completedPickups.length})
          </button>
        </div>

        <div class="cards-grid-2">
          ${cardsHtml}
        </div>
      </div>
    </div>
  `;
};

function renderNgoAlertCard(a) {
  let statusBadge = '<span class="badge badge-green">Available Now</span>';
  if (a.status === 'claimed') statusBadge = `<span class="badge badge-blue">Claimed · ${a.claimedBy}</span>`;
  if (a.status === 'picked_up') statusBadge = `<span class="badge badge-lime">✓ Picked Up · ${a.peopleFed} people fed</span>`;

  return `
    <div class="surplus-card ${a.status}">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
        <div>
          <div style="font-size:0.78rem; font-weight:600; color:var(--primary);">${a.hostel} · ${a.distanceKm}</div>
          <h3 style="font-size:1.15rem; margin-top:2px;">${a.mealName} — ${a.quantityKg} kg</h3>
        </div>
        ${statusBadge}
      </div>

      <div class="meal-menu-box">
        <strong>Items:</strong> ${a.foodItems}
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:10px; font-size:0.82rem; color:var(--text-muted);">
        <span>🍽️ Est. ~${a.servingsEst} servings</span>
        <span>⏰ Safe until: <strong>${a.safeUntil}</strong></span>
        <span>📍 ${a.pickupPoint}</span>
        ${a.hygieneVerified ? '<span class="badge badge-green">✓ Hygiene Verified</span>' : ''}
      </div>

      ${a.status === 'available' ? `
        <button class="btn btn-primary" data-action="claim-surplus" data-alert-id="${a.id}">
          🤝 Claim Surplus Food
        </button>
      ` : ''}

      ${a.status === 'claimed' ? `
        <div style="background:var(--info-soft); border:1px solid #BAE6FD; border-radius:10px; padding:12px;">
          <div style="font-size:0.84rem; margin-bottom:10px;">
            Show Pickup Code <strong style="font-size:1rem; color:#0369A1;">${a.pickupCode}</strong> at ${a.pickupPoint}.
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <input type="number" id="fed-input-${a.id}" class="form-control" style="max-width:140px; padding:7px 10px;" value="${a.servingsEst}" min="1" aria-label="People fed" />
            <button class="btn btn-secondary btn-sm" data-action="pickup-surplus" data-alert-id="${a.id}">
              ✓ Confirm Pickup &amp; People Fed
            </button>
          </div>
        </div>
      ` : ''}
    </div>
  `;
}
