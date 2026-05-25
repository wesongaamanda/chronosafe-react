import React from 'react';
import { useAuth } from '../context/AuthContext';

const links = [
  { id: 'home',       label: 'Home' },
  { id: 'features',   label: 'Features' },
  { id: 'prediction', label: 'Prediction' },
  { id: 'prevention', label: 'Prevention' },
  { id: 'protection', label: 'Protection' },
  { id: 'dashboard',  label: 'Dashboard' },
  { id: 'tracking',   label: 'Tracking' },
];

export default function Navbar({ currentPage, showPage }) {
  const { logout } = useAuth();

  return (
    <nav>
      <div className="logo">ChronoSafe</div>
      <ul className="nav-links">
        {links.map(l => (
          <li key={l.id}>
            <button
              className={`nav-link${currentPage === l.id ? ' active' : ''}`}
              onClick={() => showPage(l.id)}
            >
              {l.label}
            </button>
          </li>
        ))}
        <li>
          <button className="nav-link logout" onClick={logout}>Logout</button>
        </li>
      </ul>
    </nav>
  );
}
