// components/Notes.js
import React, { useEffect, useState } from 'react';

function api(path, token, opts = {}) {
  // ✅ Fixed backend URL
  const url = (process.env.REACT_APP_API_URL || 'http://localhost:5000') + path;

  // 🔍 Debugging log to see what’s being requested
  console.log("API Request:", url, "Token:", token, "Opts:", opts);

  return fetch(url, {
    ...opts,
    headers: {
      ...(opts.headers || {}),
      Authorization: token ? `Bearer ${token}` : "",
      'Content-Type': 'application/json',
    },
  });
}

export default function Notes({ token, user, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [limitReached, setLimitReached] = useState(false);

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line
  }, []);

  async function fetchNotes() {
    try {
      const res = await api('/notes', token);
      if (res.status === 401) return onLogout();

      const j = await res.json();
      if (!res.ok) {
        console.error("❌ Error fetching notes:", j);
        return;
      }

      console.log("✅ Notes fetched:", j);
      setNotes(j);
    } catch (err) {
      console.error("❌ Network/Fetch error:", err);
    }
  }

  async function createNote(e) {
    e.preventDefault();
    try {
      const res = await api('/notes', token, {
        method: 'POST',
        body: JSON.stringify({ title, content }),
      });
      const j = await res.json();

      if (res.status === 403 && j.error === 'note limit reached') {
        setLimitReached(true);
        return;
      }
      if (!res.ok) {
        alert(j.error || 'Error creating note');
        return;
      }

      setTitle('');
      setContent('');
      fetchNotes();
    } catch (err) {
      console.error("❌ Create note error:", err);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete?')) return;
    try {
      await api('/notes/' + id, token, { method: 'DELETE' });
      fetchNotes();
    } catch (err) {
      console.error("❌ Delete error:", err);
    }
  }

  async function upgrade() {
    const slug = prompt('Enter tenant slug to upgrade (acme or globex)');
    if (!slug) return;
    try {
      const res = await api('/tenants/' + slug + '/upgrade', token, {
        method: 'POST',
      });
      const j = await res.json();
      if (!res.ok) return alert(j.error || 'Error upgrading');
      alert('✅ Upgraded — note limit removed');
      setLimitReached(false);
      fetchNotes();
    } catch (err) {
      console.error("❌ Upgrade error:", err);
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '40px auto' }}>
      <div
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <h1>Notes</h1>
        <div>
          <b>{user?.email}</b> ({user?.role}){" "}
          <button onClick={onLogout}>Logout</button>
        </div>
      </div>

      <form onSubmit={createNote} style={{ marginBottom: 20 }}>
        <input
          placeholder="Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <input
          placeholder="Content"
          value={content}
          onChange={e => setContent(e.target.value)}
        />
        <button type="submit">Create</button>
      </form>

      {limitReached && (
        <div style={{ padding: 12, border: '1px solid orange', marginBottom: 12 }}>
          <strong>Free plan note limit reached.</strong>{" "}
          <button onClick={upgrade}>Upgrade to Pro</button>
        </div>
      )}

      <ul>
        {notes.map(n => (
          <li key={n._id} style={{ marginBottom: 12 }}>
            <h4>{n.title}</h4>
            <p>{n.content}</p>
            <small>{new Date(n.createdAt).toLocaleString()}</small>
            <br />
            <button onClick={() => remove(n._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
