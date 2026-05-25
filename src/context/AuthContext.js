import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

function getUsers() {
  return JSON.parse(localStorage.getItem('cs_users') || '{}');
}
function saveUsers(users) {
  localStorage.setItem('cs_users', JSON.stringify(users));
}
function getSession() {
  return localStorage.getItem('cs_session');
}
function setSession(username) {
  localStorage.setItem('cs_session', username);
}
function clearSession() {
  localStorage.removeItem('cs_session');
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSession);

  const login = (username, password) => {
    const users = getUsers();
    if (!users[username]) return 'Account not found. Please sign up first.';
    if (users[username].password !== password) return 'Incorrect password.';
    setSession(username);
    setUser(username);
    return null;
  };

  const signup = (username, email, password, confirm) => {
    if (!username || !email || !password || !confirm) return 'Please fill in all fields.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    if (password !== confirm) return 'Passwords do not match.';
    const users = getUsers();
    if (users[username]) return 'Username already taken.';
    users[username] = { email, password };
    saveUsers(users);
    setSession(username);
    setUser(username);
    return null;
  };

  const googleAuth = () => {
    const mockName = 'GoogleUser_' + Math.floor(Math.random() * 9000 + 1000);
    const users = getUsers();
    if (!users[mockName]) {
      users[mockName] = { email: mockName + '@gmail.com', password: '' };
      saveUsers(users);
    }
    setSession(mockName);
    setUser(mockName);
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, googleAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
