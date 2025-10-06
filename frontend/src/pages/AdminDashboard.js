import React, { useEffect, useState } from 'react';
import { get, post } from '../api'; // we will add delete
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState('');
  const nav = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return nav('/');
    fetchUsers();
  }, [nav, token]);

  const fetchUsers = async () => {
    const res = await get('/api/admin/users/', token);
    if (Array.isArray(res)) setUsers(res);
    else setErr(res.detail || 'Failed to fetch users');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('name');
    nav('/');
  };

  const handleDelete = async (feedbackId) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) return;
    try {
      const res = await fetch(`/api/feedback/${feedbackId}/delete/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Token ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        fetchUsers(); // refresh list
      } else {
        alert(data.detail || 'Delete failed');
      }
    } catch (e) {
      alert('Error deleting feedback');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
      <nav style={{ backgroundColor: '#1976d2', color: '#fff', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
        <button onClick={handleLogout} style={{ backgroundColor: '#fff', color: '#1976d2', border: 'none', padding: '8px 16px', borderRadius: 5, cursor: 'pointer', fontWeight: 'bold' }}>Logout</button>
      </nav>

      <div style={{ padding: 20 }}>
        {err && <div style={{ color: 'red', marginBottom: 10 }}>{err}</div>}

        {Array.isArray(users) && users.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {users.map(u => (
              <div key={u.username} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 15, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', transition: 'transform 0.2s' }}>
                <h3 style={{ margin: '0 0 10px 0' }}>{u.username}</h3>
                <p style={{ margin: '0 0 10px 0', color: '#555' }}>{u.email}</p>
                <h4 style={{ margin: '10px 0 5px 0' }}>Feedbacks:</h4>
                {u.feedback.length > 0 ? (
                  <ul style={{ paddingLeft: 20 }}>
                    {u.feedback.map((f, i) => (
                      <li key={i} style={{ marginBottom: 5 }}>
                        {f.text} — <b>{f.sentiment}</b> (score: {f.score}) {' '}
                        <button 
                          onClick={() => handleDelete(f.id)} 
                          style={{ background: 'red', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 6px', cursor: 'pointer', fontSize: 12 }}
                        >
                          Delete
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ color: '#888' }}>No feedback yet.</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p>No users found.</p>
        )}
      </div>
    </div>
  );
}
