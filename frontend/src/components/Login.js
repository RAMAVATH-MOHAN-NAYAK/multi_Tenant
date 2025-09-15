import React, { useState } from 'react';

export default function Login({ onLogin }){
  const [email, setEmail] = useState('admin@acme.test');
  const [password, setPassword] = useState('password');
  const [err, setErr] = useState(null);
  const API_BASE = "http://localhost:5000";

  async function submit(e){
    e.preventDefault();
    setErr(null);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const j = await res.json();
      if (!res.ok) return setErr(j.error || 'login failed');

      // j.user now contains tenantId
      // optionally, display tenantId or fetch tenant name later
      onLogin(j);

    } catch (err) {
      setErr('network error');
    }
  }

  return (
    <div style={{maxWidth:640, margin:'40px auto', padding:20}}>
      <h1>Multi-tenant Notes — Login</h1>
      <form onSubmit={submit}>
        <div>
          <label>Email</label>
          <input value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div>
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button type="submit">Login</button>
      </form>
      {err && <p style={{color:'red'}}>{err}</p>}

      <h3>Test accounts</h3>
      <ul>
        <li>admin@acme.test / password</li>
        <li>user@acme.test / password</li>
        <li>admin@globex.test / password</li>
        <li>user@globex.test / password</li>
      </ul>
    </div>
  );
}
