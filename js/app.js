/* ==========================================================================
   MessSaver — App Router, Auth Modal, Event Delegation & Animations
   ========================================================================== */

(function () {
  const store = window.MessStore;
  const views = window.MessViews;

  const navbarEl = document.getElementById('navbar');
  const mobileDrawerEl = document.getElementById('mobile-drawer');
  const mainEl = document.getElementById('main-content');
  const footerEl = document.getElementById('footer');
  const modalBackdropEl = document.getElementById('modal-backdrop');
  const modalContainerEl = document.getElementById('modal-container');
  const toastContainerEl = document.getElementById('toast-container');

  let selectedAuthRole = 'student';
  let authMode = 'login';

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    toast.innerHTML = `
      <span>${type === 'error' ? '⚠️' : '✅'}</span>
      <span>${message}</span>
    `;
    toastContainerEl.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  function animateCounters() {
    const els = document.querySelectorAll('[data-counter]');
    els.forEach((el) => {
      const target = Number(el.getAttribute('data-counter')) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      const duration = 850;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = current.toLocaleString() + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function renderNavbar(state) {
    const user = state.currentUser;

    const publicLinks = `
      <a href="#home" class="nav-link" data-action="go-home">Home</a>
      <a href="#how-it-works" class="nav-link" data-action="go-section" data-target="how-it-works">How It Works</a>
      <a href="#features" class="nav-link" data-action="go-section" data-target="features">Features</a>
      <a href="#impact" class="nav-link" data-action="go-section" data-target="impact">Impact</a>
    `;

    const rightControls = user
      ? `
        <div class="user-pill desktop-only">
          <div class="user-avatar">${user.name.charAt(0).toUpperCase()}</div>
          <div class="user-meta">
            <strong>${user.name}</strong>
            <span>${user.role === 'student' ? 'Student' : user.role === 'staff' ? 'Mess Staff' : 'NGO Partner'}</span>
          </div>
        </div>
        <button class="btn btn-outline btn-sm desktop-only" data-action="switch-role-modal">Switch Role</button>
        <button class="btn btn-ghost btn-sm desktop-only" data-action="logout">
          ${MessIcons.logout} Logout
        </button>
      `
      : `
        <button class="btn btn-ghost desktop-only" data-action="open-auth" data-mode="login">Login</button>
        <button class="btn btn-primary desktop-only" data-action="open-auth" data-mode="register">Get Started</button>
      `;

    navbarEl.innerHTML = `
      <div class="container navbar-inner">
        <div class="brand" data-action="go-home">
          <div class="brand-icon">${MessIcons.logoLeaf}</div>
          <div class="brand-text">
            <span class="brand-name">MessSaver</span>
            <span class="brand-tagline">Vote. Save. Share. Sustain.</span>
          </div>
        </div>

        <nav class="nav-links" aria-label="Primary navigation">
          ${user ? `
            <button class="nav-link" data-action="go-home">Landing Page</button>
            <span class="badge badge-green">Active: ${user.role.toUpperCase()} DASHBOARD</span>
          ` : publicLinks}
        </nav>

        <div class="nav-actions">
          ${rightControls}
          <button class="hamburger-btn" data-action="toggle-mobile-menu" aria-label="Toggle Menu">
            ${MessIcons.menu}
          </button>
        </div>
      </div>
    `;

    mobileDrawerEl.innerHTML = `
      <div class="mobile-drawer-panel">
        ${user ? `
          <div style="padding:8px 0; border-bottom:1px solid var(--border); margin-bottom:6px;">
            <strong>${user.name}</strong>
            <div style="font-size:0.8rem; color:var(--text-subtle);">${user.org}</div>
          </div>
          <button class="btn btn-outline" data-action="go-home">Landing Page</button>
          <button class="btn btn-outline" data-action="switch-role-modal">Switch Role</button>
          <button class="btn btn-danger-outline" data-action="logout">Logout</button>
        ` : `
          <a href="#home" class="nav-link" data-action="go-home">Home</a>
          <a href="#how-it-works" class="nav-link" data-action="go-section" data-target="how-it-works">How It Works</a>
          <a href="#features" class="nav-link" data-action="go-section" data-target="features">Features</a>
          <a href="#impact" class="nav-link" data-action="go-section" data-target="impact">Impact</a>
          <button class="btn btn-outline" data-action="open-auth" data-mode="login">Login</button>
          <button class="btn btn-primary" data-action="open-auth" data-mode="register">Get Started</button>
        `}
      </div>
    `;
  }

  function renderApp() {
    const state = store.getState();
    renderNavbar(state);

    if (!state.currentUser) {
      mainEl.innerHTML = views.renderLanding();
      footerEl.innerHTML = views.renderFooter();
      footerEl.classList.remove('hidden');
      animateCounters();
    } else {
      footerEl.classList.add('hidden');
      if (state.currentUser.role === 'student') {
        mainEl.innerHTML = views.renderStudentDashboard();
      } else if (state.currentUser.role === 'staff') {
        mainEl.innerHTML = views.renderStaffDashboard();
      } else {
        mainEl.innerHTML = views.renderNgoDashboard();
      }
    }
  }

  function openAuthModal(mode = 'login', defaultRole = 'student') {
    authMode = mode;
    selectedAuthRole = defaultRole;
    renderAuthModalBody();
    modalBackdropEl.classList.remove('hidden');
  }

  function renderAuthModalBody() {
    const roleCards = [
      { id: 'student', icon: '🎓', label: 'Student', desc: 'Vote on daily meals' },
      { id: 'staff', icon: '👨‍🍳', label: 'Mess Staff', desc: 'Plan prep & log waste' },
      { id: 'ngo', icon: '🤝', label: 'NGO / Shelter', desc: 'Claim surplus food' }
    ].map((r) => `
      <button type="button" class="role-option ${selectedAuthRole === r.id ? 'active' : ''}" data-action="select-auth-role" data-role="${r.id}">
        <div style="font-size:1.35rem; margin-bottom:4px;">${r.icon}</div>
        <div style="font-weight:700; font-size:0.86rem;">${r.label}</div>
        <div style="font-size:0.72rem; color:var(--text-subtle);">${r.desc}</div>
      </button>
    `).join('');

    modalContainerEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <div>
          <h2 style="font-size:1.35rem;">${authMode === 'login' ? 'Sign In to MessSaver' : 'Get Started with MessSaver'}</h2>
          <p style="font-size:0.86rem; color:var(--text-muted);">Choose your portal role or jump right in with a 1-click demo.</p>
        </div>
        <button class="btn btn-ghost btn-sm" data-action="close-modal" aria-label="Close modal">✕</button>
      </div>

      <div style="background:var(--mint-soft); border:1px solid #BBF7D0; border-radius:12px; padding:12px 14px; margin-bottom:18px;">
        <div style="font-size:0.8rem; font-weight:700; color:var(--primary); margin-bottom:8px;">⚡ 1-Click Hackathon Demo Logins</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" data-action="demo-login" data-role="student">🎓 Student Demo</button>
          <button type="button" class="btn btn-secondary btn-sm" data-action="demo-login" data-role="staff">👨‍🍳 Mess Staff Demo</button>
          <button type="button" class="btn btn-outline btn-sm" data-action="demo-login" data-role="ngo">🤝 NGO Demo</button>
        </div>
      </div>

      <form id="auth-form">
        <div class="form-label" style="margin-bottom:8px;">Select Role</div>
        <div class="role-grid">${roleCards}</div>

        <div class="form-grid" style="margin-bottom:16px;">
          <div class="form-group">
            <label class="form-label" for="auth-name">Full Name / Organization</label>
            <input id="auth-name" name="name" type="text" class="form-control" placeholder="${selectedAuthRole === 'ngo' ? 'e.g., CareSmile Foundation' : 'e.g., Priya Nair'}" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="auth-org">${selectedAuthRole === 'student' ? 'Hostel Block & Room' : selectedAuthRole === 'staff' ? 'Mess Unit' : 'Location / Distance'}</label>
            <input id="auth-org" name="org" type="text" class="form-control" placeholder="${selectedAuthRole === 'student' ? 'Block A · Room 108' : selectedAuthRole === 'staff' ? 'Central Hostel Mess' : 'Sector 4 · 1.8 km'}" required />
          </div>
          <div class="form-group full">
            <label class="form-label" for="auth-email">Email Address</label>
            <input id="auth-email" name="email" type="email" class="form-control" placeholder="name@campus.edu" required />
          </div>
        </div>

        <button type="submit" class="btn btn-primary" style="width:100%;">
          ${authMode === 'login' ? 'Sign In & Open Dashboard' : 'Create Account & Open Dashboard'}
        </button>
      </form>
    `;
  }

  function openInfoModal(topic) {
    const contentMap = {
      about: {
        title: 'About MessSaver',
        body: 'MessSaver is a smart hostel food waste prevention and surplus redistribution platform built for college campuses. By linking student meal voting with kitchen preparation and local NGO pickup alerts, hostels cut avoidable food waste while nourishing nearby communities.'
      },
      contact: {
        title: 'Contact MessSaver Team',
        body: 'Campus Sustainability Desk · Email: hello@messsaver.org · Helpline: +91 98765 43210 · Hostel Block A Sustainability Office. Built for fast web access across all devices with zero app install.'
      },
      privacy: {
        title: 'Privacy Policy',
        body: 'MessSaver stores only essential meal vote preferences, kitchen leftover logs, and verified NGO pickup coordination records. Student individual votes are aggregated into kitchen headcounts and never shared externally.'
      },
      terms: {
        title: 'Terms and Conditions',
        body: 'Surplus food broadcasts must strictly adhere to campus food-safety guidelines (fresh, unserved, hygienically stored, with clear safe-to-eat-until timestamps). Environmental savings metrics displayed on the platform are transparent estimates.'
      }
    };
    const info = contentMap[topic] || contentMap.about;
    modalContainerEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h2 style="font-size:1.3rem;">${info.title}</h2>
        <button class="btn btn-ghost btn-sm" data-action="close-modal">✕</button>
      </div>
      <p style="color:var(--text-muted); line-height:1.7; margin-bottom:20px;">${info.body}</p>
      <button class="btn btn-primary" data-action="close-modal">Got It</button>
    `;
    modalBackdropEl.classList.remove('hidden');
  }

  function closeModal() {
    modalBackdropEl.classList.add('hidden');
  }

  function closeMobileDrawer() {
    mobileDrawerEl.classList.add('hidden');
  }

  // Global Click Delegation
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-action]');
    if (!trigger) {
      if (e.target === modalBackdropEl) closeModal();
      return;
    }

    const action = trigger.getAttribute('data-action');
    closeMobileDrawer();

    switch (action) {
      case 'toggle-mobile-menu':
        mobileDrawerEl.classList.toggle('hidden');
        break;

      case 'go-home':
        if (store.getState().currentUser) {
          // Return to landing preview while preserving user option? Let's log out to landing cleanly or scroll
          store.logout();
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;

      case 'go-section': {
        const targetId = trigger.getAttribute('data-target');
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        break;
      }

      case 'open-auth':
        openAuthModal(trigger.getAttribute('data-mode') || 'login', 'student');
        break;

      case 'switch-role-modal':
        openAuthModal('login', store.getState().currentUser ? store.getState().currentUser.role : 'student');
        break;

      case 'select-auth-role':
        selectedAuthRole = trigger.getAttribute('data-role') || 'student';
        renderAuthModalBody();
        break;

      case 'demo-login': {
        const role = trigger.getAttribute('data-role');
        const user = store.loginAsDemo(role);
        closeModal();
        if (user) showToast(`Logged in as ${user.name} (${role.toUpperCase()})`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      }

      case 'logout':
        store.logout();
        showToast('Logged out successfully.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;

      case 'reset-demo':
        store.resetDemoData();
        showToast('Demo data reset to clean baseline.');
        break;

      case 'set-tab':
        store.setActiveTab(trigger.getAttribute('data-tab'));
        break;

      case 'cast-vote': {
        const mealId = trigger.getAttribute('data-meal');
        const choice = trigger.getAttribute('data-choice');
        const targetDate = trigger.getAttribute('data-date') || undefined;
        const res = store.castMealVote(mealId, choice, targetDate);
        showToast(res.message, res.ok ? 'success' : 'error');
        break;
      }

      case 'toggle-deadline': {
        const mealId = trigger.getAttribute('data-meal');
        store.toggleMealDeadline(mealId);
        const meal = store.getState().mealsConfig[mealId];
        showToast(`${meal.name} voting is now ${meal.isOpenForDemo ? 'OPEN' : 'CLOSED'}.`);
        break;
      }

      case 'quick-alert-from-log': {
        const logId = trigger.getAttribute('data-log-id');
        const log = store.getState().wasteLogs.find((l) => l.id === logId);
        if (log) {
          store.publishSurplusAlert({
            mealName: `${log.mealName} Surplus`,
            foodItems: log.items,
            quantityKg: log.leftoverKg,
            safeUntil: 'Within 3 hours',
            pickupPoint: 'Mess Loading Gate 2',
            wasteLogId: log.id
          });
          showToast(`Surplus alert broadcast to NGOs (${log.leftoverKg} kg)!`);
        }
        break;
      }

      case 'claim-surplus': {
        const alertId = trigger.getAttribute('data-alert-id');
        const res = store.claimSurplusAlert(alertId);
        if (res.ok) {
          showToast(`Claimed! Pickup code: ${res.alert.pickupCode}`);
        } else {
          showToast(res.message, 'error');
        }
        break;
      }

      case 'pickup-surplus': {
        const alertId = trigger.getAttribute('data-alert-id');
        const fedInput = document.getElementById(`fed-input-${alertId}`);
        const peopleFed = fedInput ? Number(fedInput.value) : 25;
        const res = store.markAlertPickedUp(alertId, peopleFed);
        if (res.ok) {
          showToast(`Pickup confirmed! ${res.alert.peopleFed} people supported.`);
        }
        break;
      }

      case 'open-info':
        openInfoModal(trigger.getAttribute('data-info'));
        break;

      case 'close-modal':
        closeModal();
        break;
    }
  });

  // Global Form Submit Delegation
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (form.id === 'auth-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const user = store.loginOrRegister({
        name: fd.get('name'),
        org: fd.get('org'),
        email: fd.get('email'),
        role: selectedAuthRole
      });
      closeModal();
      showToast(`Welcome, ${user.name}!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (form.id === 'waste-log-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const entry = store.recordWasteLog({
        mealId: fd.get('mealId'),
        preparedKg: fd.get('preparedKg'),
        consumedKg: fd.get('consumedKg'),
        condition: fd.get('condition'),
        items: fd.get('items')
      });
      showToast(`Recorded ${entry.leftoverKg} kg leftover for ${entry.mealName}.`);
    } else if (form.id === 'surplus-alert-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const alert = store.publishSurplusAlert({
        mealName: fd.get('mealName'),
        quantityKg: fd.get('quantityKg'),
        safeUntil: fd.get('safeUntil'),
        pickupPoint: fd.get('pickupPoint'),
        foodItems: fd.get('foodItems')
      });
      showToast(`Surplus Alert published (${alert.quantityKg} kg · OTP ${alert.pickupCode})!`);
    }
  });

  // Keyboard Escape closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeMobileDrawer();
    }
  });

  store.subscribe(renderApp);
  renderApp();
})();
