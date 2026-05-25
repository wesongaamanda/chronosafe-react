import React, { useState, useEffect } from 'react';

// ── WEATHER ALERTS ─────────────────────────────────────────────────────────
function WeatherAlertPanel() {
  const [wx, setWx] = useState(null);

  useEffect(() => {
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=-1.29&longitude=36.82' +
      '&current_weather=true&hourly=relativehumidity_2m,precipitation_probability' +
      '&forecast_days=1&timezone=Africa/Nairobi'
    )
      .then(r => r.json())
      .then(d => {
        if (!d || !d.current_weather) return;
        const cw = d.current_weather;
        const precip = d.hourly?.precipitation_probability?.[0] ?? 0;
        const hum = d.hourly?.relativehumidity_2m?.[0] ?? 0;
        setWx({ temp: cw.temperature, wind: cw.windspeed, precip, hum });
      })
      .catch(() => {});
  }, []);

  if (!wx) {
    return (
      <div className="prevention-card" style={{ gridColumn: '1 / -1' }}>
        <h3>🌦 Weather Risk Alerts</h3>
        <p style={{ color: 'var(--muted)', fontSize: 13 }}>Loading weather data from Open-Meteo...</p>
      </div>
    );
  }

  const alerts = [];
  if (wx.wind > 50)    alerts.push({ icon: '💨', msg: `High wind speed: ${wx.wind} km/h — reduced vehicle stability`, level: 'danger' });
  if (wx.wind > 30)    alerts.push({ icon: '🌬️', msg: `Moderate wind: ${wx.wind} km/h — caution on open roads`, level: 'warning' });
  if (wx.precip > 70)  alerts.push({ icon: '🌧️', msg: `${wx.precip}% precipitation probability — wet roads expected`, level: 'warning' });
  if (wx.hum > 90)     alerts.push({ icon: '🌫️', msg: `Humidity at ${wx.hum}% — possible low visibility or fog`, level: 'warning' });
  if (alerts.length === 0) alerts.push({ icon: '✅', msg: 'All weather conditions normal — low risk', level: 'safe' });

  return (
    <div className="prevention-card" style={{ gridColumn: '1 / -1' }}>
      <h3>🌦 Weather Risk Alerts</h3>
      <p>
        Powered by <strong style={{ color: 'var(--text)' }}>Open-Meteo API</strong> (free, no key required).
        Automatically generates alerts when weather conditions increase accident probability.
      </p>
      <div className="api-badge active">● Open-Meteo LIVE</div>
      <div className="alert-list" style={{ marginTop: 12 }}>
        {alerts.map((a, i) => (
          <div
            key={i}
            className="alert-item"
            style={{
              borderLeft: `3px solid ${a.level === 'danger' ? 'var(--danger)' : a.level === 'warning' ? 'var(--yellow)' : 'var(--green)'}`,
            }}
          >
            <span className="alert-icon">{a.icon}</span>
            <span style={{ color: a.level === 'safe' ? 'var(--green)' : a.level === 'warning' ? 'var(--yellow)' : 'var(--danger)', fontSize: 13 }}>
              {a.msg}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── HERE TRAFFIC INTEGRATION INFO ─────────────────────────────────────────
function TrafficPanel() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState(null);

  // Demo: use Nominatim to geocode and show what would be queried from HERE
  const simulate = async () => {
    if (!query.trim()) return;
    setStatus({ loading: true });
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      if (!data.length) { setStatus({ error: 'Location not found.' }); return; }
      const loc = data[0];
      setStatus({
        found: true,
        name: loc.display_name.split(',').slice(0, 2).join(','),
        lat: parseFloat(loc.lat).toFixed(4),
        lon: parseFloat(loc.lon).toFixed(4),
        hereQuery: `https://data.traffic.hereapi.com/v7/incidents?in=circle:${parseFloat(loc.lat).toFixed(4)},${parseFloat(loc.lon).toFixed(4)};r=2000&apiKey=YOUR_HERE_KEY`,
      });
    } catch {
      setStatus({ error: 'Geocoding failed.' });
    }
  };

  return (
    <div className="prevention-card">
      <h3>🚦 Traffic Incident Prevention</h3>
      <p>
        Integrates with the <strong style={{ color: 'var(--text)' }}>HERE Traffic API</strong> (free tier: 250k calls/mo)
        to pull live road incidents, congestion zones, and hazard warnings. Enter a location to
        generate the query endpoint.
      </p>
      <div className="api-badge pending">○ HERE Traffic API — add key to activate</div>
      <div style={{ marginTop: 12 }}>
        <input
          type="text"
          placeholder="Location (e.g. Westlands, Nairobi)"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && simulate()}
        />
        <button className="btn-primary" style={{ marginTop: 8, width: '100%' }} onClick={simulate}>
          Generate Incident Query
        </button>
      </div>
      {status?.loading && <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 10 }}>Geocoding...</p>}
      {status?.error && <div className="error-msg" style={{ marginTop: 10 }}>{status.error}</div>}
      {status?.found && (
        <div style={{ marginTop: 12, background: 'var(--surface)', borderRadius: 8, padding: '12px 14px', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6, fontFamily: 'Space Mono, monospace' }}>GEOCODED LOCATION</div>
          <div style={{ fontSize: 13, color: 'var(--text)', marginBottom: 10 }}>{status.name} ({status.lat}, {status.lon})</div>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'Space Mono, monospace', marginBottom: 4 }}>HERE INCIDENTS ENDPOINT</div>
          <code style={{
            display: 'block',
            fontSize: 10,
            color: 'var(--yellow)',
            wordBreak: 'break-all',
            lineHeight: 1.6,
            fontFamily: 'Space Mono, monospace',
          }}>
            {status.hereQuery}
          </code>
          <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8 }}>
            Replace <code style={{ color: 'var(--text)' }}>YOUR_HERE_KEY</code> with your free key from{' '}
            <a href="https://developer.here.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text)' }}>
              developer.here.com
            </a>
          </p>
        </div>
      )}
    </div>
  );
}

// ── AUTOMATED ALERT PROTOCOLS ──────────────────────────────────────────────
function AlertProtocols() {
  const protocols = [
    { icon: '📱', title: 'SMS / Push Notification', desc: 'Trigger Twilio SMS or Firebase push when TTC drops below threshold.', api: 'Twilio API', tier: 'paid' },
    { icon: '📧', title: 'Email Alert', desc: 'Send automated incident reports via SendGrid when a high-risk event is logged.', api: 'SendGrid API', tier: 'free tier' },
    { icon: '🚨', title: 'Emergency Contact', desc: 'Auto-dial or message a designated contact when a collision event is detected.', api: 'Twilio Voice', tier: 'paid' },
    { icon: '📡', title: 'Webhook Dispatch', desc: 'POST incident data to your ops platform (Slack, PagerDuty, custom) in real time.', api: 'Any webhook', tier: 'free' },
  ];

  return (
    <div className="prevention-card">
      <h3>🚨 Automated Alert Protocols</h3>
      <p>
        When the prediction engine flags a risk event, these protocols fire automatically
        to notify the right people instantly.
      </p>
      <div className="alert-list" style={{ marginTop: 12 }}>
        {protocols.map(p => (
          <div key={p.title} className="alert-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
              <span className="alert-icon">{p.icon}</span>
              <strong style={{ fontSize: 13 }}>{p.title}</strong>
              <span className={`api-badge ${p.tier === 'free' || p.tier === 'free tier' ? 'active' : ''}`} style={{ marginLeft: 'auto' }}>
                {p.api} · {p.tier}
              </span>
            </div>
            <span style={{ fontSize: 12, color: 'var(--muted)', paddingLeft: 26 }}>{p.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── PAGE ───────────────────────────────────────────────────────────────────
export default function PreventionPage() {
  return (
    <section className="page-section">
      <h2>Prevention</h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 8, maxWidth: 700, lineHeight: 1.8 }}>
        Prevention turns prediction scores into action. When sensors flag elevated risk,
        ChronoSafe triggers automated protocols — alerts, routing changes, and emergency
        contacts — to stop incidents before they happen.
      </p>

      <div className="prevention-grid" style={{ marginTop: 32 }}>
        <WeatherAlertPanel />
        <TrafficPanel />
        <AlertProtocols />
      </div>

      {/* Platform integration reference */}
      <div style={{ marginTop: 24, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: 28 }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', marginBottom: 16 }}>Prevention Platform Stack</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {[
            { name: 'Open-Meteo', purpose: 'Weather risk scoring', cost: 'Free, no key', status: 'active' },
            { name: 'HERE Traffic API', purpose: 'Road incident detection', cost: 'Free 250k/mo', status: 'pending' },
            { name: 'OpenRouteService', purpose: 'Safe re-routing', cost: 'Free 2k/day', status: 'active' },
            { name: 'Twilio', purpose: 'SMS / voice alerts', cost: 'Paid, trial free', status: 'pending' },
            { name: 'SendGrid', purpose: 'Email incident reports', cost: 'Free 100/day', status: 'pending' },
            { name: 'Firebase FCM', purpose: 'Push notifications', cost: 'Free tier', status: 'pending' },
          ].map(item => (
            <div key={item.name} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '14px 16px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <strong style={{ fontSize: 13, fontFamily: 'Syne, sans-serif' }}>{item.name}</strong>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: item.status === 'active' ? 'var(--green)' : 'var(--muted)',
                  display: 'inline-block',
                }} />
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6 }}>
                {item.purpose}<br />
                <span style={{ color: item.status === 'active' ? 'var(--green)' : 'var(--yellow)', fontSize: 11 }}>
                  {item.cost}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}