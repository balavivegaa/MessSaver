# MessSaver — Vote. Save. Share. Sustain.

A responsive, hackathon-ready web platform connecting **Students**, **Hostel Mess Staff**, and **NGOs / Orphanages** to prevent hostel food waste and share edible surplus food responsibly.

## Features
- **Landing Page**: Hero illustration, animated Live Impact Preview (clearly marked demo baseline + live session updates), Problem & Solution sections, 5-step How It Works, Sustainability Impact metrics, and interactive legal/about/contact modals.
- **Student Dashboard**:
  - Vote `🍽️ I Will Eat` or `🚫 I Will Skip` for Breakfast, Lunch, and Dinner before deadlines
  - Duplicate-vote protection per student/day/meal with live vote updates
  - Interactive 7-day Weekly Meal Calendar
  - Personal Sustainability Impact summary (clearly marked as estimates)
- **Mess Staff / Admin Dashboard**:
  - Live expected headcount & recommended prep quantities vs traditional flat prep
  - One-click voting deadline lock/unlock controls
  - Post-meal Leftover & Waste Logger (edible vs compostable)
  - Instant Surplus Food Alert publisher with pickup OTP codes
- **NGO / Orphanage Dashboard**:
  - Live feed of nearby edible surplus food alerts
  - Claim workflow with double-claim prevention, pickup code verification, and people-fed logging

## How to Run
1. **Zero-install option**: Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari).
2. **Local server option (Python 3)**:
   ```bash
   python server.py
   ```
   Then visit `http://127.0.0.1:8000`.
