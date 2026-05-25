import React, { useState, useEffect, useRef } from 'react';

// ── TTC CALCULATOR ──────────────────────────────────────────────────────────
function TTCCalculator() {
  const [speed, setSpeed] = useState('');
  const [distance, setDistance] = useState('');
  const [result, setResult] = useState(null);

  const calculate = () => {
    const s = parseFloat(speed);
    const d = parseFloat(distance);
    if (!s || !d || s <= 0) { setResult({ error: 'Enter valid speed and distance.' }); return; }
    const ttc = d / (s / 3.6); // convert km/h to m/s
    let level = 'safe';
    let label = 'Safe';
    if (ttc < 2) { level = 'danger'; label = 'CRITICAL'; }
    else if (ttc < 4) { level = 'warning'; label = 'Warning'; }
    setResult({ ttc: ttc.toFixed(2), level, label });
  };

  return (
    <div className="ttc-calculator">
      <h3>⏱ Time-To-Collision (TTC) Calculator</h3>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16 }}>
        Formula: TTC = Distance ÷ Relative Speed. Under 2 s = critical. 2–4 s = warning.
      </p>
      <div className="ttc-inputs">
        <div className="input-group">
          <label>Speed (km/h)</label>
          <input type="number" placeholder="e.g. 60" value={speed} onChange={e => setSpeed(e.target.value)} />
        </div>
        <div className="input-group">
          <label>Gap Distance (m)</label>
          <input type="number" placeholder="e.g. 30" value={distance} onChange={e => setDistance(e.target.value)} />
        </div>
        <button className="btn-primary" onClick={calculate} style={{ marginTop: 20 }}>
          Calculate
        </button>
      </div>
      {result && !result.error && (
        <div className="ttc-result">
          <span style={{ color: 'var(--muted)' }}>TTC: </span>
          <strong className={`value ${result.level}`}>{result.ttc}s</strong>
          <span style={{ marginLeft: 16, color: 'var(--muted)' }}>Status: </span>
          <strong className={`value ${result.level}`}>{result.label}</strong>
        </div>
      )}
      {result?.error && <div className="error-msg" style={{ marginTop: 12 }}>{result.error}</div>}
    </div>
  );
}

// ── MOTION SENSOR ──────────────────────────────────────────────────────────
function MotionSensor() {
  const [motion, setMotion] = useState(null);
  const [active, setActive] = useState(false);
  const handlerRef = useRef(null);

  const start = () => {
    if (!window.DeviceMotionEvent) {
      alert('DeviceMotion API not available on this device/browser.');
      return;
    }
    handlerRef.current = (e) => {
      const a = e.acceleration || {};
      setMotion({
        x: (a.x || 0).toFixed(2),
        y: (a.y || 0).toFixed(2),
        z: (a.z || 0).toFixed(2),
        total: Math.sqrt((a.x||0)**2 + (a.y||0)**2 + (a.z||0)**2).toFixed(2),
      });
    };
    window.addEventListener('devicemotion', handlerRef.current);
    setActive(true);
  };

  const stop = () => {
    if (handlerRef.current) {
      window.removeEventListener('devicemotion', handlerRef.current);
      handlerRef.current = null;
    }
    setActive(false);
    setMotion(null);
  };

  useEffect(() => () => stop(), []); // cleanup

  const total = motion ? parseFloat(motion.total) : 0;
  const impactLevel = total > 15 ? 'danger' : total > 8 ? 'warning' : 'safe';

  return (
    <div className="sensor-card">
      <div className="sensor-status">
        <div className={`status-dot ${active ? impactLevel : 'inactive'}`} />
        <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'Space Mono, monospace' }}>
          {active ? 'LIVE' : 'IDLE'} · ACCELEROMETER
        </span>
      </div>
      <h3>Motion / Impact Sensor</h3>
      <p>
        Uses the device's built-in accelerometer (Web DeviceMotion API) to detect sudden
        acceleration changes indicating a collision, hard brake, or erratic movement.
      </p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button className="btn-primary" onClick={start} disabled={active}>Start</button>
        <button className="btn-ghost" onClick={stop} disabled={!active}>Stop</button>
      </div>
      {motion ? (
        <div className="sensor-reading">
          <span className="label">Acceleration (m/s²)</span>
          <span className="value">X: {motion.x}  Y: {motion.y}  Z: {motion.z}</span>
          <span className="label" style={{ marginTop: 6 }}>Impact Force (total)</span>
          <span className={`value ${impactLevel}`}>{motion.total} m/s² — {impactLevel.toUpperCase()}</span>
        </div>
      ) : (
        <div className="sensor-reading">
          <span className="label">Status</span>
          <span className="value" style={{ color: 'var(--muted)' }}>
            {active ? 'Waiting for motion data...' : 'Sensor inactive. Works best on mobile.'}
          </span>
        </div>
      )}
    </div>
  );
}

// ── GPS SPEED SENSOR ────────────────────────────────────────────────────────
function GPSSensor() {
  const [data, setData] = useState(null);
  const [active, setActive] = useState(false);
  const watchRef = useRef(null);

  const start = () => {
    if (!navigator.geolocation) { alert('Geolocation not supported.'); return; }
    setActive(true);
    watchRef.current = navigator.geolocation.watchPosition(
      pos => {
        const speedMs = pos.coords.speed || 0;
        const speedKmh = (speedMs * 3.6).toFixed(1);
        setData({ speed: speedKmh, accuracy: Math.round(pos.coords.accuracy) });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 2000 }
    );
  };

  const stop = () => {
    if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
    setActive(false);
    setData(null);
  };

  useEffect(() => () => stop(), []);

  const spd = data ? parseFloat(data.speed) : 0;
  const level = spd > 120 ? 'danger' : spd > 80 ? 'warning' : 'safe';

  return (
    <div className="sensor-card">
      <div className="sensor-status">
        <div className={`status-dot ${active ? 'safe' : 'inactive'}`} />
        <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'Space Mono, monospace' }}>
          {active ? 'LIVE' : 'IDLE'} · GPS SPEED
        </span>
      </div>
      <h3>GPS Speed Sensor</h3>
      <p>
        Uses the browser Geolocation API to read real-time speed from GPS. Flags overspeed
        conditions that elevate accident risk. Pairs with TTC to compute collision probability.
      </p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button className="btn-primary" onClick={start} disabled={active}>Start</button>
        <button className="btn-ghost" onClick={stop} disabled={!active}>Stop</button>
      </div>
      <div className="sensor-reading">
        <span className="label">Speed</span>
        <span className={`value ${active && data ? level : ''}`}>
          {data ? `${data.speed} km/h` : active ? 'Acquiring GPS...' : 'Inactive'}
        </span>
        {data && (
          <>
            <span className="label" style={{ marginTop: 6 }}>GPS Accuracy</span>
            <span className="value">±{data.accuracy}m</span>
          </>
        )}
      </div>
    </div>
  );
}

// ── WEATHER RISK SENSOR ────────────────────────────────────────────────────
function WeatherSensor() {
  const [wx, setWx] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetch_ = () => {
    setLoading(true);
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=-1.29&longitude=36.82' +
      '&current_weather=true&hourly=relativehumidity_2m,visibility&timezone=Africa/Nairobi'
    )
      .then(r => r.json())
      .then(d => {
        if (!d || !d.current_weather) { setLoading(false); return; }
        const cw = d.current_weather;
        const vis = d.hourly?.visibility?.[0];
        const hum = d.hourly?.relativehumidity_2m?.[0];
        setWx({ temp: cw.temperature, wind: cw.windspeed, vis, hum });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetch_(); }, []);

  const riskLevel = () => {
    if (!wx) return 'safe';
    if (wx.wind > 50 || (wx.vis && wx.vis < 500)) return 'danger';
    if (wx.wind > 30 || (wx.hum && wx.hum > 90)) return 'warning';
    return 'safe';
  };

  const level = riskLevel();

  return (
    <div className="sensor-card">
      <div className="sensor-status">
        <div className={`status-dot ${wx ? level : 'inactive'}`} />
        <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'Space Mono, monospace' }}>
          LIVE · OPEN-METEO API
        </span>
      </div>
      <h3>Weather Risk Sensor</h3>
      <p>
        Pulls real-time Nairobi weather from the <strong style={{ color: 'var(--text)' }}>Open-Meteo API</strong> (free,
        no key required). Flags poor visibility, rain, and high winds as elevated accident-risk conditions.
      </p>
      <button className="btn-ghost" onClick={fetch_} disabled={loading} style={{ marginBottom: 12 }}>
        {loading ? 'Refreshing...' : 'Refresh'}
      </button>
      {wx ? (
        <div className="sensor-reading">
          <span className="label">Temperature / Wind</span>
          <span className="value">{wx.temp}°C · {wx.wind} km/h wind</span>
          {wx.hum != null && (
            <>
              <span className="label" style={{ marginTop: 6 }}>Humidity</span>
              <span className={`value ${wx.hum > 90 ? 'warning' : 'safe'}`}>{wx.hum}%</span>
            </>
          )}
          <span className="label" style={{ marginTop: 6 }}>Risk Level</span>
          <span className={`value ${level}`}>{level.toUpperCase()}</span>
        </div>
      ) : (
        <div className="sensor-reading">
          <span className="value" style={{ color: 'var(--muted)' }}>Loading weather data...</span>
        </div>
      )}
    </div>
  );
}

// ── PAGE ───────────────────────────────────────────────────────────────────
export default function PredictionPage() {
  return (
    <section className="page-section">
      <h2>Prediction</h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 8, maxWidth: 700, lineHeight: 1.8 }}>
        ChronoSafe uses a layered sensor stack to compute real-time risk scores. Each sensor
        feeds an independent data stream that our engine fuses into a single threat prediction.
        Sensors used: <strong style={{ color: 'var(--text)' }}>GPS/GNSS</strong>,{' '}
        <strong style={{ color: 'var(--text)' }}>Accelerometer/Gyroscope</strong>, and{' '}
        <strong style={{ color: 'var(--text)' }}>Weather telemetry</strong>.
      </p>

      <div className="section-label" style={{ marginTop: 40, marginBottom: 0 }}>
        LIVE SENSOR READINGS
      </div>

      <div className="prediction-grid">
        <MotionSensor />
        <GPSSensor />
        <WeatherSensor />
      </div>

      <TTCCalculator />

      {/* Sensor architecture reference */}
      <div style={{ marginTop: 32, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: 28 }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', marginBottom: 16 }}>Sensor Architecture Reference</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          {[
            {
              sensor: 'GPS / GNSS',
              api: 'Browser Geolocation API',
              data: 'Speed, position, heading',
              use: 'Overspeed detection, route deviation',
            },
            {
              sensor: 'Accelerometer + Gyroscope',
              api: 'Web DeviceMotion API',
              data: 'G-force, tilt, sudden changes',
              use: 'Hard braking, collision, rollover',
            },
            {
              sensor: 'Weather Station',
              api: 'Open-Meteo (free)',
              data: 'Rain, fog, wind, humidity',
              use: 'Visibility risk, road surface risk',
            },
            {
              sensor: 'Traffic Layer',
              api: 'HERE Traffic API (free tier)',
              data: 'Incidents, congestion, hazards',
              use: 'Route-level threat scoring',
            },
            {
              sensor: 'Computer Vision',
              api: 'Roboflow / Hugging Face',
              data: 'Object detection, crowd density',
              use: 'Perimeter intrusion, pedestrian risk',
            },
            {
              sensor: 'Routing Engine',
              api: 'OpenRouteService (free)',
              data: 'Road type, curvature, speed limits',
              use: 'Pre-journey risk profiling',
            },
          ].map(s => (
            <div key={s.sensor} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 18px' }}>
              <div style={{ fontFamily: 'Space Mono, monospace', fontSize: 11, color: 'var(--muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                {s.sensor}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text)', marginBottom: 4 }}>
                <span style={{ color: 'var(--muted)' }}>API: </span>{s.api}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6 }}>
                <strong style={{ color: 'var(--text)' }}>Data:</strong> {s.data}<br />
                <strong style={{ color: 'var(--text)' }}>Use:</strong> {s.use}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}