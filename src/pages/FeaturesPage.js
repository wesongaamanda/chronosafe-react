import React from 'react';

const features = [
  {
    tag: 'CORE',
    title: 'Prediction',
    desc: 'We analyze movement, speed, and behavioural sensor data to predict risks before they escalate using real-time telemetry.',
  },
  {
    tag: 'CORE',
    title: 'Prevention',
    desc: 'Automated alerts and protocols — via HERE Traffic API and weather data — stop problems before they happen.',
  },
  {
    tag: 'CORE',
    title: 'Protection',
    desc: 'We secure systems, infrastructure, and users at every level through continuous monitoring and encrypted data flows.',
  },
  {
    tag: 'LIVE',
    title: 'Live Tracking',
    desc: 'Real-time GPS movement tracking with full road directions powered by OpenRouteService and Leaflet maps.',
  },
  {
    tag: 'SENSOR',
    title: 'Motion Detection',
    desc: 'Device accelerometer and gyroscope data feeds our TTC (Time-To-Collision) engine for instant crash-risk scoring.',
  },
  {
    tag: 'API',
    title: 'Weather Risk',
    desc: 'Open-Meteo API delivers live rain, fog, and wind data to flag weather-based risk elevations automatically.',
  },
];

export default function FeaturesPage() {
  return (
    <section className="page-section">
      <h2>Features</h2>
      <div className="features-grid">
        {features.map(f => (
          <div className="feature-card" key={f.title}>
            <div className="feature-tag">{f.tag}</div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
