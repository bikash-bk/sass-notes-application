import React, { useEffect, useState } from "react";
import { fetchNotes, createNote, deleteNote, upgradeTenant } from "../api";
import "../Notes.css";

export default function Notes({ token, user, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");
  const [tenantSlug, setTenantSlug] = useState(null);
  const [refreshFlag, setRefreshFlag] = useState(0);

  useEffect(() => {
    const slug = user?.email?.split("@")[1]?.split(".")[0];
    setTenantSlug(slug);
  }, [user]);

  useEffect(() => {
    async function load() {
      try {
        const n = await fetchNotes(token);
        setNotes(n);
      } catch (e) {
        console.error(e);
        setMsg("Failed to fetch notes");
      }
    }
    load();
  }, [token, refreshFlag]);

  async function add(e) {
    e.preventDefault();
    setMsg("");
    try {
      await createNote(token, { title, body });
      setTitle("");
      setBody("");
      setRefreshFlag((f) => f + 1);
    } catch (err) {
      setMsg(err.message || "Create failed");
    }
  }

  async function remove(id) {
    await deleteNote(token, id);
    setRefreshFlag((f) => f + 1);
  }

  async function doUpgrade() {
    if (!tenantSlug) return;
    try {
      await upgradeTenant(token, tenantSlug);
      setMsg("Upgraded to Pro. Note limit removed.");
      setRefreshFlag((f) => f + 1);
    } catch (e) {
      setMsg("Upgrade failed");
    }
  }

  const isFreeAndLimitReached = notes.length >= 3;

  return (
    <div className="notes-container">
      {/* Header */}
      <div className="notes-header">
        <h2>
          Notes — {user.email} ({user.role})
        </h2>
        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>

      {/* Create Note Card */}
      <div className="notes-card">
        <h3>Create Note</h3>
        <form onSubmit={add} className="note-form">
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea
            placeholder="Body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
          />
          <button type="submit" className="primary-btn">
            Create
          </button>
        </form>
        {isFreeAndLimitReached && (
          <div className="warning">⚠ Free plan limit reached (3 notes).</div>
        )}
        {user.role === "Admin" && isFreeAndLimitReached && (
          <button className="upgrade-btn" onClick={doUpgrade}>
            Upgrade to Pro
          </button>
        )}
      </div>

      {/* Notes List */}
      <div className="notes-list">
        <h3>Your Notes ({notes.length})</h3>
        {msg && <div className="info">{msg}</div>}

        {notes.map((n) => (
          <div key={n._id} className="note-item">
            <div className="note-header">
              <strong>{n.title || "(no title)"}</strong>
              <button className="delete-btn" onClick={() => remove(n._id)}>
                Delete
              </button>
            </div>
            <p className="note-body">{n.body}</p>
            <small className="note-date">
              {new Date(n.createdAt).toLocaleString()}
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}
