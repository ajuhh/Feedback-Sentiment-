import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { post } from '../api'; // your existing post helper

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');

    try {
      // call your backend login API
      const response = await post('/api/login/', form);

      // check if response has token
      if (response && response.token) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('username', response.username);
        localStorage.setItem('name', response.name || '');
        
        // redirect based on admin flag
        if (response.admin) nav('/admin');
        else nav('/feedback');
      } else {
        // handle errors safely
        setErr(response?.detail || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      setErr('Server error. Please try again.');
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Login</h2>
      <form onSubmit={submit} style={{ maxWidth: 480 }}>
        <div>
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <input
            required
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <div style={{ marginTop: 8 }}>
          <button type="submit">Login</button>
        </div>
        {err && <div style={{ color: 'red', marginTop: 8 }}>{err}</div>}
      </form>
    </div>
  );
}
