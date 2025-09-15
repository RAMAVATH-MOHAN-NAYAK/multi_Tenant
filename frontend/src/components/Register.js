import React, { useState, useEffect } from 'react';

export default function Register({ onRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tenantId, setTenantId] = useState(''); // stores selected tenant _id
  const [tenants, setTenants] = useState([]);  // array of tenants
  const [err, setErr] = useState(null);

  const API_BASE = "http://localhost:5000";

  // Fetch tenants from backend
  useEffect(() => {
    async function fetchTenants() {
      try {
        const res = await fetch(`${API_BASE}/tenants`);
        if (!res.ok) throw new Error('Failed to fetch tenants');
        const data = await res.json();
        setTenants(data);
        if (data.length) setTenantId(data[0]._id); // default selection
      } catch (err) {
        console.error(err);
        setErr('Failed to load tenants');
      }
    }
    fetchTenants();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setErr(null);

    if (!email || !password || !tenantId) {
      return setErr('email, password and tenant required'); // front-end validation
    }

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, tenant: tenantId }) // send tenantId
      });

      const j = await res.json();
      if (!res.ok) return setErr(j.error || 'register failed');

      onRegister(j); // Pass token + user up
    } catch (err) {
      console.error(err);
      setErr('network error');
    }
  }

  return (
    <div className="form-container">
      <h1>Create Account</h1>
      <form onSubmit={submit}>
        <div className="form-group">
          <label>Email</label>
          <input
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Tenant</label>
          <select
            value={tenantId}
            onChange={e => setTenantId(e.target.value)}
          >
            {tenants.map(t => (
              <option key={t._id} value={t._id}>{t.name}</option>
            ))}
          </select>
        </div>
        <button type="submit">Register</button>
      </form>
      {err && <p className="error">{err}</p>}
    </div>
  );
}
