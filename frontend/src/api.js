const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export async function login(email, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if(!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

export async function fetchNotes(token) {
  const res = await fetch(`${API_URL}/notes`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return res.json();
}

export async function createNote(token, payload) {
  const res = await fetch(`${API_URL}/notes`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function deleteNote(token, id) {
  const res = await fetch(`${API_URL}/notes/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return res.json();
}

export async function upgradeTenant(token, tenantSlug) {
  const res = await fetch(`${API_URL}/tenants/${tenantSlug}/upgrade`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return res.json();
}
