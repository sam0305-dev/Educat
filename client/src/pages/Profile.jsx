import React, { useContext, useEffect, useState } from 'react'
import { FaUser, FaEnvelope, FaSave, FaCheckCircle } from 'react-icons/fa'
import { api } from '../lib/api.js'
import { AuthContext } from '../App.jsx'

export default function Profile() {
  const { user, setUser } = useContext(AuthContext)
  const [form, setForm] = useState({ name: '', email: '', bio: '' })
  const [msg, setMsg] = useState('')

  useEffect(() => { fetchMe() }, [])

  async function fetchMe() {
    const { data } = await api.get('/users/me')
    setForm({ name: data.name || '', email: data.email || '', bio: data.bio || '' })
  }

  async function save() {
    const { data } = await api.put('/users/me', form)
    setUser({ ...user, ...data })
    localStorage.setItem('user', JSON.stringify({ ...user, ...data }))
    setMsg('Saved!')
    setTimeout(() => setMsg(''), 1500)
  }

  if (!user) return <div>Please login</div>

  return (
    <div className="auth-wrap auth-container">
      {msg && <div className="toast success"><FaCheckCircle style={{ marginRight: 8 }} />{msg}</div>}
      <h2>Profile</h2>
      <div className="auth-card">
        <div className="field">
          <label>Name</label>
          <div className="input-wrap">
            <FaUser className="icon" />
            <input className="input with-icon" value={form.name} onChange={(e) => setForm(v => ({ ...v, name: e.target.value }))} />
          </div>
        </div>
        <div className="field">
          <label>Email</label>
          <div className="input-wrap">
            <FaEnvelope className="icon" />
            <input className="input with-icon" value={form.email} onChange={(e) => setForm(v => ({ ...v, email: e.target.value }))} />
          </div>
        </div>
        <div className="field">
          <label>Bio</label>
          <textarea className="input" rows="4" value={form.bio} onChange={(e) => setForm(v => ({ ...v, bio: e.target.value }))}></textarea>
        </div>
        <div className="muted">Joined: {new Date(user.joinedAt).toLocaleString()}</div>
        <button className="btn" onClick={save}><FaSave style={{ marginRight: 8 }} />Save</button>
        {msg && <span style={{ marginLeft: 8 }} className="muted">{msg}</span>}
      </div>
    </div>
  )
}


