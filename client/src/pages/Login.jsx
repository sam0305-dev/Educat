import React, { useContext, useState } from 'react'
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaCheckCircle } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { api, setAuthToken } from '../lib/api.js'
import { AuthContext } from '../App.jsx'

export default function Login() {
  const { setToken, setUser } = useContext(AuthContext)
  const [email, setEmail] = useState('admin@elearn.local')
  const [password, setPassword] = useState('asdfghj')
  const [error, setError] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [justLoggedIn, setJustLoggedIn] = useState(false)
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await api.post('/auth/login', { email, password })
      setToken(data.token)
      setUser(data.user)
      setAuthToken(data.token)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      setJustLoggedIn(true)
      setTimeout(() => setJustLoggedIn(false), 1800)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="container auth-wrap auth-container">
      {justLoggedIn && (
        <div className="toast success"><FaCheckCircle style={{ marginRight: 8 }} />Logged in successfully</div>
      )}
      <h2>Login</h2>
      {error && <div className="card" style={{ borderColor: 'tomato' }}>{error}</div>}
      <form onSubmit={onSubmit} className="auth-card">
        <div className="field">
          <label>Email</label>
          <div className="input-wrap">
            <FaEnvelope className="icon" />
            <input className="input with-icon" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label>Password</label>
          <div className="input-wrap">
            <FaLock className="icon" />
            <input type={showPass ? 'text' : 'password'} className="input with-icon" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="toggle-eye" onClick={() => setShowPass(v => !v)}>{showPass ? <FaEyeSlash /> : <FaEye />}</button>
          </div>
        </div>
        <button className="btn" type="submit">Login</button>
      </form>
      <p className="muted">Default admin: admin@elearn.local / asdfghj</p>
    </div>
  )
}


