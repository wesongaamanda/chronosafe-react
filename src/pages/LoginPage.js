import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage({ onSwitch }) {
  const { login, googleAuth } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    setError('');
    if (!username || !password) { setError('Please fill in all fields.'); return; }
    const err = login(username, password);
    if (err) setError(err);
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h2>Welcome Back</h2>
        <p className="subtitle">Log in to your ChronoSafe account</p>
        {error && <div className="error-msg">{error}</div>}
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
        />
        <button className="btn-primary btn-full" onClick={handleLogin}>Log In</button>
        <div className="divider"><span>OR</span></div>
        <button className="social-btn" onClick={googleAuth}>Continue with Google</button>
        <p className="switch-text">
          Don't have an account?{' '}
          <span onClick={onSwitch}>Sign up</span>
        </p>
      </div>
    </div>
  );
}
