/* ==========================================================================
   MessSaver — Landing Page & Public Footer View
   ========================================================================== */

window.MessViews = window.MessViews || {};

window.MessViews.renderLanding = function () {
  const store = window.MessStore;
  const impact = store.getLiveImpactMetrics();

  return `
    <!-- Hero Section -->
    <section id="home" class="hero">
      <div class="container hero-grid">
        <div>
          <div class="hero-eyebrow">
            ${MessIcons.logoLeaf}
            <span>Vote. Save. Share. Sustain.</span>
          </div>
          <h1 class="hero-title">
            Save Food Before It <span>Becomes Waste.</span>
          </h1>
          <p class="hero-subtitle">
            MessSaver connects students, hostel mess staff and NGOs to prevent food waste,
            manage meals smarter and share surplus food responsibly.
          </p>
          <div class="hero-cta">
            <button class="btn btn-primary btn-lg" data-action="open-auth" data-mode="register">
              Get Started Free
            </button>
            <a href="#how-it-works" class="btn btn-outline btn-lg">
              Explore How It Works
            </a>
          </div>
          <div class="hero-trust">
            <div class="hero-trust-item">
              <span style="color:var(--secondary)">${MessIcons.checkCircle}</span>
              <span>No app installation needed</span>
            </div>
            <div class="hero-trust-item">
              <span style="color:var(--secondary)">${MessIcons.checkCircle}</span>
              <span>Built for mobile, tablet &amp; laptop</span>
            </div>
            <div class="hero-trust-item">
              <span style="color:var(--secondary)">${MessIcons.checkCircle}</span>
              <span>3 connected portals</span>
            </div>
          </div>
        </div>

        <div class="hero-visual">
          ${MessIcons.heroScene}
          <div class="hero-floating-badge">
            <span class="badge badge-green">Live Hostel Sync</span>
            <span><strong>84%</strong> student vote turnout today</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Live Impact Preview -->
    <section class="impact-preview-section">
      <div class="container">
        <div class="impact-banner">
          <div class="impact-banner-header">
            <div>
              <h2 style="font-size:1.3rem;">Live Impact Preview</h2>
              <p style="font-size:0.88rem; color:var(--text-muted);">
                Real-time campus waste prevention and surplus redistribution metrics.
              </p>
            </div>
            <span class="badge badge-lime">
              ⚡ Demo Data + Live Session Updates
            </span>
          </div>

          <div class="impact-counters-grid">
            <div class="impact-stat-card">
              <div class="impact-stat-icon" style="background:var(--mint); color:var(--primary);">
                ${MessIcons.utensils}
              </div>
              <div class="impact-stat-value" data-counter="${impact.mealsPlanned}">0</div>
              <div class="impact-stat-label">Meals Planned</div>
              <div class="impact-stat-sub">Voted accurately before prep (demo)</div>
            </div>

            <div class="impact-stat-card">
              <div class="impact-stat-icon" style="background:var(--highlight-soft); color:#3F6212;">
                ${MessIcons.chartBar}
              </div>
              <div class="impact-stat-value" data-counter="${impact.foodWasteReducedKg}" data-suffix=" kg">0 kg</div>
              <div class="impact-stat-label">Food Waste Reduced</div>
              <div class="impact-stat-sub">Prevented from over-cooking (demo)</div>
            </div>

            <div class="impact-stat-card">
              <div class="impact-stat-icon" style="background:var(--mint); color:var(--primary);">
                ${MessIcons.truck}
              </div>
              <div class="impact-stat-value" data-counter="${impact.foodSharedKg}" data-suffix=" kg">0 kg</div>
              <div class="impact-stat-label">Food Shared</div>
              <div class="impact-stat-sub">Delivered to verified NGOs (demo)</div>
            </div>

            <div class="impact-stat-card">
              <div class="impact-stat-icon" style="background:var(--info-soft); color:#0369A1;">
                ${MessIcons.heartHand}
              </div>
              <div class="impact-stat-value" data-counter="${impact.peopleSupported}">0</div>
              <div class="impact-stat-label">People Supported</div>
              <div class="impact-stat-sub">Community meals served (demo)</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Problem Section -->
    <section class="section section-alt">
      <div class="container">
        <div class="section-header">
          <span class="section-kicker">The Problem</span>
          <h2 class="section-title">Why College Hostels Waste Tons of Good Food</h2>
          <p class="section-desc">
            Every day, institutional dining halls cook blindly for maximum capacity while edible surplus sits uncoordinated.
          </p>
        </div>

        <div class="cards-grid-4">
          <div class="card card-hover problem-card">
            <div class="card-icon" style="background:var(--warning-soft); color:var(--warning);">
              ${MessIcons.alertTriangle}
            </div>
            <h3 class="card-title">Blind Demand Prep</h3>
            <p class="card-text">
              Hostels often prepare food without accurate headcount prediction, cooking for 100% capacity even on weekends or exam days.
            </p>
          </div>

          <div class="card card-hover problem-card">
            <div class="card-icon" style="background:var(--danger-soft); color:var(--danger);">
              ${MessIcons.utensils}
            </div>
            <h3 class="card-title">Excess Preparation Waste</h3>
            <p class="card-text">
              Uncounted absences mean hundreds of chapatis, rice, and curries go untouched and end up in bins after meal hours.
            </p>
          </div>

          <div class="card card-hover problem-card">
            <div class="card-icon" style="background:var(--info-soft); color:#0369A1;">
              ${MessIcons.droplet}
            </div>
            <h3 class="card-title">Hidden Resource Loss</h3>
            <p class="card-text">
              Wasting food also wastes thousands of liters of water, cooking fuel, hostel mess budgets, and kitchen staff labour.
            </p>
          </div>

          <div class="card card-hover problem-card">
            <div class="card-icon" style="background:var(--warning-soft); color:#B45309;">
              ${MessIcons.bell}
            </div>
            <h3 class="card-title">Broken Coordination</h3>
            <p class="card-text">
              Safe, edible surplus food rarely reaches nearby orphanages or shelters in time due to slow manual phone calls.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Solution Section -->
    <section id="features" class="section">
      <div class="container">
        <div class="section-header">
          <span class="section-kicker">The Solution</span>
          <h2 class="section-title">Four Smart Modules Working Together</h2>
          <p class="section-desc">
            Simple enough for a 5-second student tap, powerful enough for hostel operations and NGO rescue logistics.
          </p>
        </div>

        <div class="cards-grid-4">
          <div class="card card-hover solution-card">
            <div class="card-icon" style="background:var(--mint); color:var(--primary);">
              ${MessIcons.checkCircle}
            </div>
            <h3 class="card-title">1. Student Meal Voting</h3>
            <p class="card-text">
              Students tap <strong>I Will Eat</strong> or <strong>I Will Skip</strong> before meal deadlines with duplicate-vote protection and a weekly menu calendar.
            </p>
          </div>

          <div class="card card-hover solution-card">
            <div class="card-icon" style="background:var(--mint); color:var(--primary);">
              ${MessIcons.chartBar}
            </div>
            <h3 class="card-title">2. Waste Tracking Dashboard</h3>
            <p class="card-text">
              Mess staff view live demand forecasts, prep recommendations, and log post-meal leftovers to identify waste patterns.
            </p>
          </div>

          <div class="card card-hover solution-card">
            <div class="card-icon" style="background:var(--highlight-soft); color:#3F6212;">
              ${MessIcons.bell}
            </div>
            <h3 class="card-title">3. Surplus Food Alert</h3>
            <p class="card-text">
              Edible leftovers trigger instant verified pickup alerts so nearby NGOs and orphanages can claim and collect food safely.
            </p>
          </div>

          <div class="card card-hover solution-card">
            <div class="card-icon" style="background:var(--mint); color:var(--primary);">
              ${MessIcons.globe}
            </div>
            <h3 class="card-title">4. Sustainability Counter</h3>
            <p class="card-text">
              Tracks food saved, estimated CO₂ emissions prevented, water conserved, hostel savings, and community meals served.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works -->
    <section id="how-it-works" class="section section-alt">
      <div class="container">
        <div class="section-header">
          <span class="section-kicker">How It Works</span>
          <h2 class="section-title">From Meal Vote to Community Impact in 5 Steps</h2>
          <p class="section-desc">
            A closed-loop daily workflow designed for college hostels and campus kitchens.
          </p>
        </div>

        <div class="steps-timeline">
          <div class="step-card">
            <div class="step-number">1</div>
            <h3 class="card-title">Students Vote</h3>
            <p class="card-text">Students vote Eat or Skip on Breakfast, Lunch, and Dinner before the cutoff time.</p>
          </div>
          <div class="step-card">
            <div class="step-number">2</div>
            <h3 class="card-title">Staff Review Demand</h3>
            <p class="card-text">Mess supervisors see exact headcount and recommended prep quantities.</p>
          </div>
          <div class="step-card">
            <div class="step-number">3</div>
            <h3 class="card-title">Record Leftovers</h3>
            <p class="card-text">After meal service, staff log leftover weight and mark edible surplus.</p>
          </div>
          <div class="step-card">
            <div class="step-number">4</div>
            <h3 class="card-title">Share with NGOs</h3>
            <p class="card-text">Verified NGOs claim surplus alerts and pick up meals with a pickup code.</p>
          </div>
          <div class="step-card">
            <div class="step-number">5</div>
            <h3 class="card-title">Calculate Impact</h3>
            <p class="card-text">MessSaver updates food saved, CO₂ prevented, and people supported live.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Sustainability Impact Showcase + Role Entry -->
    <section id="impact" class="section">
      <div class="container">
        <div class="section-header">
          <span class="section-kicker">Sustainability &amp; Portals</span>
          <h2 class="section-title">Measured Environmental Impact &amp; Instant Role Demos</h2>
          <p class="section-desc">
            Environmental equivalents below are clearly marked estimates. Jump straight into any role dashboard to test the live workflow!
          </p>
        </div>

        <div class="cards-grid-3" style="margin-bottom: 36px;">
          <div class="card" style="background:var(--mint-soft); border-color:#BBF7D0;">
            <span class="badge badge-green" style="margin-bottom:10px;">Estimated CO₂e Saved</span>
            <div style="font-size:2rem; font-weight:800; color:var(--primary-dark); font-family:'Plus Jakarta Sans',sans-serif;">
              ${impact.co2PreventedKg.toLocaleString()} kg CO₂e
            </div>
            <p class="card-text" style="margin-top:6px;">
              Estimated using ~2.5 kg CO₂e avoided per kg of food waste prevented from landfill.
            </p>
          </div>

          <div class="card" style="background:var(--info-soft); border-color:#BAE6FD;">
            <span class="badge badge-blue" style="margin-bottom:10px;">Estimated Water Saved</span>
            <div style="font-size:2rem; font-weight:800; color:#0C4A6E; font-family:'Plus Jakarta Sans',sans-serif;">
              ${(impact.waterSavedLiters / 1000).toLocaleString()} kL
            </div>
            <p class="card-text" style="margin-top:6px;">
              Estimated virtual water footprint (~1,000 L/kg) conserved across grains, dairy &amp; produce.
            </p>
          </div>

          <div class="card" style="background:var(--highlight-soft); border-color:#D9F99D;">
            <span class="badge badge-lime" style="margin-bottom:10px;">Estimated Budget Saved</span>
            <div style="font-size:2rem; font-weight:800; color:#365314; font-family:'Plus Jakarta Sans',sans-serif;">
              ₹${impact.moneySavedInr.toLocaleString()}
            </div>
            <p class="card-text" style="margin-top:6px;">
              Estimated hostel mess ingredient savings (~₹130/kg) reinvested into food quality.
            </p>
          </div>
        </div>

        <div class="cards-grid-3">
          <div class="card card-hover role-entry-card">
            <div>
              <span class="badge badge-green" style="margin-bottom:10px;">Portal 1 · Student</span>
              <h3 class="card-title">Student Meal Dashboard</h3>
              <p class="card-text">Vote Eat or Skip for Breakfast, Lunch &amp; Dinner, browse the weekly menu calendar, and view your estimated food saved.</p>
            </div>
            <button class="btn btn-primary" data-action="demo-login" data-role="student">
              Launch Student Demo →
            </button>
          </div>

          <div class="card card-hover role-entry-card">
            <div>
              <span class="badge badge-lime" style="margin-bottom:10px;">Portal 2 · Hostel Mess Staff</span>
              <h3 class="card-title">Mess Staff &amp; Admin Dashboard</h3>
              <p class="card-text">Review expected demand, manage voting deadlines, log post-meal leftovers, and broadcast surplus alerts to NGOs.</p>
            </div>
            <button class="btn btn-primary" data-action="demo-login" data-role="staff">
              Launch Mess Staff Demo →
            </button>
          </div>

          <div class="card card-hover role-entry-card">
            <div>
              <span class="badge badge-blue" style="margin-bottom:10px;">Portal 3 · NGO / Orphanage</span>
              <h3 class="card-title">NGO Surplus Rescue Portal</h3>
              <p class="card-text">Receive real-time surplus alerts, claim hygienic excess meals before expiry, and confirm pickup with people fed.</p>
            </div>
            <button class="btn btn-primary" data-action="demo-login" data-role="ngo">
              Launch NGO Demo →
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
};

window.MessViews.renderFooter = function () {
  return `
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="brand" style="margin-bottom:14px;">
            <div class="brand-icon">${MessIcons.logoLeaf}</div>
            <div class="brand-text">
              <span class="brand-name" style="color:#FFFFFF;">MessSaver</span>
              <span class="brand-tagline" style="color:#86EFAC;">Vote. Save. Share. Sustain.</span>
            </div>
          </div>
          <p style="font-size:0.9rem; color:#A7F3D0; max-width:340px;">
            A smart hostel food waste reduction and surplus food sharing platform connecting students, mess teams, and local NGOs.
          </p>
        </div>

        <div>
          <h4 style="color:#FFFFFF; margin-bottom:14px; font-size:0.95rem;">Platform</h4>
          <button class="footer-link" data-action="open-info" data-info="about">About MessSaver</button>
          <a class="footer-link" href="#features">Features</a>
          <a class="footer-link" href="#how-it-works">How It Works</a>
          <a class="footer-link" href="#impact">Sustainability</a>
        </div>

        <div>
          <h4 style="color:#FFFFFF; margin-bottom:14px; font-size:0.95rem;">Legal &amp; Trust</h4>
          <button class="footer-link" data-action="open-info" data-info="privacy">Privacy Policy</button>
          <button class="footer-link" data-action="open-info" data-info="terms">Terms and Conditions</button>
        </div>

        <div>
          <h4 style="color:#FFFFFF; margin-bottom:14px; font-size:0.95rem;">Connect</h4>
          <button class="footer-link" data-action="open-info" data-info="contact">Contact</button>
          <button class="footer-link" data-action="open-auth" data-mode="login">Role Portal Login</button>
          <button class="footer-link" data-action="reset-demo">Reset Demo Data</button>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} MessSaver · Hackathon Edition. Demo baseline metrics clearly labeled.</span>
        <span>Built for Zero-Waste Campuses 🌱</span>
      </div>
    </div>
  `;
};
