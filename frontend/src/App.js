import React, { useState } from 'react';
import Login from './components/Login';
import Notes from './components/Notes';
import Register from './components/Register';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  });

  function onLogin(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }

  function onRegister(data) {
    // After registering, redirect them to login (not auto-login)
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    // You could use Navigate in Register component itself, 
    // but here we just handle session cleanup.
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Register first */}
        <Route
          path="/register"
          element={
            token ? <Navigate to="/notes" /> : <Register onRegister={onRegister} />
          }
        />
        {/* Login */}
        <Route
          path="/login"
          element={
            token ? <Navigate to="/notes" /> : <Login onLogin={onLogin} />
          }
        />
        {/* Notes (protected) */}
        <Route
          path="/notes"
          element={
            token ? (
              <Notes token={token} user={user} onLogout={logout} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        {/* Default route: go to Register if not logged in */}
        <Route
          path="/"
          element={<Navigate to={token ? "/notes" : "/register"} />}
        />
      </Routes>
    </BrowserRouter>
  );
}
