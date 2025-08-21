import React, { useContext, useState } from 'react'
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaCheckCircle } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { api, setAuthToken } from '../lib/api.js'
import { AuthContext } from '../App.jsx'

export default function Register() {
  const { setToken, setUser } = useContext(AuthContext)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [role, setRole] = useState('student')
  const [error, setError] = useState('')
  const [justRegistered, setJustRegistered] = useState(false)
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await api.post('/auth/register', { name, email, password, role })
      setToken(data.token)
      setUser(data.user)
      setAuthToken(data.token)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      setJustRegistered(true)
      setTimeout(() => setJustRegistered(false), 1800)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <div className="container auth-wrap auth-container">
      {justRegistered && (
        <div className="toast success"><FaCheckCircle style={{ marginRight: 8 }} />Account created</div>
      )}
      <h2>Register</h2>
      {error && <div className="card" style={{ borderColor: 'tomato' }}>{error}</div>}
      <form onSubmit={onSubmit} className="auth-card">
        <div className="field">
          <label>Name</label>
          <div className="input-wrap">
            <FaUser className="icon" />
            <input className="input with-icon" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        </div>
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
          <div className="muted">Minimum 6 characters</div>
        </div>
        <div className="field">
          <label>Role</label>
          <select className={`input role-select ${role}`} value={role} onChange={(e) => setRole(e.target.value)}>
            <option className="role-option student" value="student">Student</option>
            <option className="role-option teacher" value="teacher">Teacher</option>
          </select>
        </div>
        <button className="btn" type="submit">Create account</button>
      </form>
    </div>
  )
}


