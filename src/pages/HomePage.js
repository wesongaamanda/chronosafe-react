import React from 'react';

export default function HomePage({ showPage }) {
  return (
    <section className="hero">
      <h1>Predict. Prevent. Protect people at scale.</h1>
      <p className="hero-sub">ChronoSafe = safety in your hands</p>
      <div className="hero-btns">
        <button className="btn-primary" onClick={() => showPage('tracking')}>Open Tracker</button>
        <button className="btn-ghost" onClick={() => showPage('features')}>Learn More</button>
      </div>

      <div className="mv-grid" style={{ marginTop: 64, width: '100%' }}>
        <div className="mv-card">
          <div className="mv-card-title">Our Mission</div>
          <p>
            To improve public safety using AI-driven detection systems that protect
            communities, schools, and public spaces — making security seamless and non-intrusive.
          </p>
        </div>
        <div className="mv-card">
          <div className="mv-card-title">Our Vision</div>
          <p>
            To build a safer world using smart predictive security tools that are accessible
            and effective for every organisation — preventing threats before they happen.
          </p>
        </div>
      </div>

      <div className="section-label" style={{ marginTop: 64 }}>
        LAUNCHED 2026 &nbsp;·&nbsp; PRODUCTS BELOW
      </div>
    </section>
  );
}
