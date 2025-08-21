import React, { useEffect, useMemo, useState } from 'react'
import { NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Courses from './pages/Courses.jsx'
import CourseDetail from './pages/CourseDetail.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Profile from './pages/Profile.jsx'
import Quiz from './pages/Quiz.jsx'
import Certificate from './pages/Certificate.jsx'
import Footer from './components/Footer.jsx'

export const AuthContext = React.createContext(null)

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user') || 'null') } catch { return null }
  })
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light')
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const logout = () => {
    setToken('')
    setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const ctx = useMemo(() => ({ token, setToken, user, setUser, logout }), [token, user])

  return (
    <AuthContext.Provider value={ctx}>
      <div className="nav">
        <div className="nav-inner container">
          <NavLink to="/" className="brand"><img src={theme === 'dark' ? '/logo-dark.svg' : '/logo.svg'} alt="EduCat" />EduCat</NavLink>
          <div className="nav-links">
            {!user && <NavLink to="/" end>Home</NavLink>}
            <NavLink to="/courses">Courses</NavLink>
            {!user && <NavLink to="/register">Register</NavLink>}
            {user && <NavLink to="/dashboard">Dashboard</NavLink>}
            {user && <NavLink to="/profile">Profile</NavLink>}
            {!user && <NavLink to="/login">Login</NavLink>}
            {user && <button className="btn secondary" onClick={logout}>Logout</button>}
            <label className="switch" title="Toggle theme">
              <input type="checkbox" checked={theme === 'dark'} onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')} />
              <span className="slider"></span>
            </label>
          </div>
        </div>
      </div>

      <div className="container main" style={{ paddingTop: 16 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/quiz/:id" element={<Quiz />} />
          <Route path="/certificate/:id" element={<Certificate />} />
        </Routes>
      </div>
      <Footer />
    </AuthContext.Provider>
  )
}

export default App


