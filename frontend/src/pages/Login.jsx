import React, { useState } from 'react';
import { login } from '../api';
import '../Login.css';   // import external CSS

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setErr('');
    try {
      const { token, user } = await login(email, password);
      onLogin(token, user);
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Notes SaaS — Login</h2>

        <form onSubmit={submit} className="login-form">
          <input
            placeholder="Email"
            type="email"
            className="login-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            placeholder="Password"
            type="password"
            className="login-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" className="login-button">
            Login
          </button>
          {err && <div className="login-error">{err}</div>}
        </form>

        <div className="login-hint">
          <p>Test accounts (password: <strong>password</strong>):</p>
          <ul>
            <li>admin@acme.test (Admin)</li>
            <li>user@acme.test (Member)</li>
            <li>admin@globex.test (Admin)</li>
            <li>user@globex.test (Member)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
