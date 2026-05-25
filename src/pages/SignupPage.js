import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function SignupPage({ onSwitch }) {
  const { signup, googleAuth } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSignup = () => {
    setError('');
    const err = signup(form.username, form.email, form.password, form.confirm);
    if (err) setError(err);
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h2>Create Account</h2>
        <p className="subtitle">Sign up to get started</p>
        {error && <div className="error-msg">{error}</div>}
        <input type="text" placeholder="Username" value={form.username} onChange={set('username')} />
        <input type="email" placeholder="Email" value={form.email} onChange={set('email')} />
        <input type="password" placeholder="Password" value={form.password} onChange={set('password')} />
        <input
          type="password"
          placeholder="Confirm Password"
          value={form.confirm}
          onChange={set('confirm')}
          onKeyDown={e => e.key === 'Enter' && handleSignup()}
        />
        <button className="btn-primary btn-full" onClick={handleSignup}>Sign Up</button>
        <div className="divider"><span>OR</span></div>
        <button className="social-btn" onClick={googleAuth}>Continue with Google</button>
        <p className="switch-text">
          Already have an account?{' '}
          <span onClick={onSwitch}>Log in</span>
        </p>
      </div>
    </div>
  );
}
