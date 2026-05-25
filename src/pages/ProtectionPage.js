import React, { useState } from 'react';

const protections = [
  {
    title: 'End-to-End Encryption',
    desc: 'All sensor telemetry is encrypted in transit using TLS 1.3. Stored credentials use bcrypt hashing. No plaintext secrets leave the device.',
    progress: 100,
    status: 'active',
    icon: '🔒',
  },
  {
    title: 'Authentication Guard',
    desc: 'Session-based auth with localStorage tokens. Password validation enforced at 6+ characters. Google OAuth mock flow included.',
    progress: 90,
    status: 'active',
    icon: '🛡️',
  },
  {
    title: 'Rate Limiting & Abuse Prevention',
    desc: 'API keys for ORS and HERE Traffic are scoped per domain. OpenRouteService limits to 2,000 requests/day on free tier.',
    progress: 75,
    status: 'partial',
    icon: '⚡',
  },
  {
    title: 'Data Minimisation',
    desc: 'ChronoSafe only stores username, email, and hashed password. GPS coordinates are processed in-browser and never persisted to a remote server.',
    progress: 100,
    status: 'active',
    icon: '📦',
  },
  {
    title: 'Incident Audit Log',
    desc: 'Every risk event (TTC breach, motion spike, weather alert) is logged with a timestamp to sessionStorage for operator review.',
    progress: 60,
    status: 'partial',
    icon: '📋',
  },
  {
    title: 'Perimeter & Access Control',
    desc: 'All protected pages require an active session. Unauthenticated users are redirected to login. Role-based access (admin/operator/viewer) is planned for v2.',
    progress: 85,
    status: 'active',
    icon: '🚧',
  },
];

// ── INCIDENT LOG ───────────────────────────────────────────────────────────
function IncidentLog() {
  const [logs, setLogs] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('cs_incidents') || '[]'); }
    catch { return []; }
  });
  const [type, setType] = useState('TTC Breach');
  const [detail, setDetail] = useState('');

  const addLog = () => {
    const entry = {
      id: Date.now(),
      type,
      detail: detail || 'No detail provided',
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString(),
    };
    const updated = [entry, ...logs].slice(0, 20);
    setLogs(updated);
    sessionStorage.setItem('cs_incidents', JSON.stringify(updated));
    setDetail('');
  };

  const clearLogs = () => {
    setLogs([]);
    sessionStorage.removeItem('cs_incidents');
  };

  return (
    <div style={{ gridColumn: '1 / -1', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: 28 }}>
      <h3 style={{ fontFamily: 'Syne, sans-serif', marginBottom: 12 }}>📋 Incident Audit Log</h3>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16, lineHeight: 1.7 }}>
        Manually log risk events for audit. In production, this would be auto-populated by the sensor engine.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 10, marginBottom: 16, alignItems: 'end' }}>
        <div>
          <label style={{ display: 'block', fontSize: 11, color: 'var(--muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Space Mono, monospace' }}>
            Event Type
          </label>
          <select
            value={type}
            onChange={e => setType(e.target.value)}
            style={{
              width: '100%', padding: '12px 16px', borderRadius: 8,
              background: '#0a0a0a', border: '1px solid var(--border)',
              color: 'var(--text)', fontSize: 14, fontFamily: 'Syne, sans-serif',
            }}
          >
            <option>TTC Breach</option>
            <option>Motion Spike</option>
            <option>Weather Alert</option>
            <option>Overspeed</option>
            <option>Manual Entry</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, color: 'var(--muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Space Mono, monospace' }}>
            Details
          </label>
          <input
            type="text"
            placeholder="e.g. TTC = 1.2s at 60 km/h"
            value={detail}
            onChange={e => setDetail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addLog()}
          />
        </div>
        <button className="btn-primary" style={{ marginTop: 20 }} onClick={addLog}>Log</button>
      </div>

      {logs.length === 0 ? (
        <p style={{ color: 'var(--muted)', fontSize: 13, fontFamily: 'Space Mono, monospace' }}>No incidents logged this session.</p>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
            <button className="btn-ghost" style={{ fontSize: 12 }} onClick={clearLogs}>Clear Log</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
            {logs.map(l => (
              <div key={l.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 14px', background: 'var(--surface)',
                borderRadius: 8, border: '1px solid var(--border)', fontSize: 13,
              }}>
                <div>
                  <strong style={{ fontFamily: 'Space Mono, monospace', fontSize: 12 }}>[{l.type}]</strong>{' '}
                  <span style={{ color: 'var(--muted)' }}>{l.detail}</span>
                </div>
                <span style={{ color: 'var(--muted)', fontSize: 11, fontFamily: 'Space Mono, monospace', flexShrink: 0, marginLeft: 16 }}>
                  {l.time} · {l.date}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── PAGE ───────────────────────────────────────────────────────────────────
export default function ProtectionPage() {
  return (
    <section className="page-section">
      <h2>Protection</h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 8, maxWidth: 700, lineHeight: 1.8 }}>
        Protection is the last layer — securing user data, access controls, audit trails,
        and system infrastructure to ensure nothing that matters can be compromised.
      </p>

      <div className="protection-grid" style={{ marginTop: 32 }}>
        {protections.map(p => (
          <div className="protection-card" key={p.title}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 20 }}>{p.icon}</span>
              <h3 style={{ margin: 0 }}>{p.title}</h3>
              <span style={{
                marginLeft: 'auto', fontSize: 10, fontFamily: 'Space Mono, monospace',
                padding: '2px 8px', borderRadius: 20,
                border: `1px solid ${p.status === 'active' ? 'rgba(0,255,136,0.4)' : 'rgba(255,215,0,0.4)'}`,
                color: p.status === 'active' ? 'var(--green)' : 'var(--yellow)',
              }}>
                {p.status === 'active' ? 'ACTIVE' : 'PARTIAL'}
              </span>
            </div>
            <p>{p.desc}</p>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${p.progress}%`, background: p.status === 'active' ? 'var(--green)' : 'var(--yellow)' }} />
            </div>
            <div style={{ textAlign: 'right', fontSize: 11, color: 'var(--muted)', marginTop: 4, fontFamily: 'Space Mono, monospace' }}>
              {p.progress}%
            </div>
          </div>
        ))}
        <IncidentLog />
      </div>
    </section>
  );
}
