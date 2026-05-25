import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [weather, setWeather] = useState(null);
  const [time, setTime] = useState(new Date());
  const [routeCount] = useState(() => parseInt(sessionStorage.getItem('cs_routes') || '0'));

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Open-Meteo weather (Nairobi)
  useEffect(() => {
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=-1.29&longitude=36.82&current_weather=true&hourly=relativehumidity_2m'
    )
      .then(r => r.json())
      .then(d => { if (d && d.current_weather) setWeather(d.current_weather); })
      .catch(() => {});
  }, []);

  const cards = [
    {
      title: 'System Status',
      value: '● Online',
      sub: 'All systems operational',
      valClass: 'dash-val online',
    },
    {
      title: 'Active Alerts',
      value: '0',
      sub: 'No active threats detected',
    },
    {
      title: 'Uptime',
      value: '99.98%',
      sub: 'This month',
    },
    {
      title: 'Tracked Routes',
      value: routeCount,
      sub: 'Routes generated this session',
    },
    {
      title: 'Local Time',
      value: time.toLocaleTimeString(),
      sub: time.toLocaleDateString(),
    },
    {
      title: 'Weather (Nairobi)',
      value: weather ? `${weather.temperature}°C` : '—',
      sub: weather ? `Wind ${weather.windspeed} km/h` : 'Loading...',
    },
  ];

  return (
    <section className="page-section">
      <h2>Dashboard</h2>
      <p className="dash-welcome">Welcome back, <strong>{user}</strong></p>
      <div className="dash-grid">
        {cards.map(c => (
          <div className="dash-card" key={c.title}>
            <h3>{c.title}</h3>
            <div className={c.valClass || 'dash-val'}>{c.value}</div>
            <div className="dash-sub">{c.sub}</div>
          </div>
        ))}
      </div>
    </section>
  );
}