import React, { useContext } from 'react'
import { NavLink } from 'react-router-dom'
import { AuthContext } from '../App.jsx'

export default function Home() {
  const { user } = useContext(AuthContext)
  return (
    <div className="main">
      {/* Full-bleed hero */}
      <section className="full-bleed hero-full">
        <div className="hero-content">
          <span className="hero-badge">New • Certificates for passed quizzes</span>
          <h1 className="hero-title-xl"><span className="hero-kicker">EduCat</span> empowers teachers and students to learn together.</h1>
          <p className="hero-sub">Upload videos, notes, and files. Watch lessons, track progress, take quizzes, and earn shareable certificates.</p>
          <div className="hero-cta">
            <NavLink className="btn" to="/courses">Browse Courses</NavLink>
            {!user && <NavLink className="btn secondary" to="/register">Create free account</NavLink>}
          </div>
        </div>
        <div className="hero-media">
          <img src="/hero.png" alt="Learning illustration" style={{ maxHeight: '60vh', height: '420px', width: 'auto', objectFit: 'contain' }} />
        </div>
      </section>

      <section className="container section">
        <div className="features-strip">
          <div className="feature-card">
            <div className="feature-emoji">🎯</div>
            <h4>Role‑based Dashboards</h4>
            <p className="muted">Tailored views for students, teachers, and admins with the actions they need most.</p>
          </div>
          <div className="feature-card">
            <div className="feature-emoji">🧠</div>
            <h4>Smart Progress</h4>
            <p className="muted">Mark lessons viewed and automatically compute course completion.</p>
          </div>
          <div className="feature-card">
            <div className="feature-emoji">📜</div>
            <h4>Certificates</h4>
            <p className="muted">Pass the quiz and instantly receive a downloadable certificate.</p>
          </div>
          <div className="feature-card">
            <div className="feature-emoji">⭐</div>
            <h4>Course Reviews</h4>
            <p className="muted">Students can rate and review courses with a simple star system.</p>
          </div>
        </div>
      </section>

      {/* Stats section removed per request */}

      <section className="container section">
        <div className="cta-band">
          <h3>Ready to start learning?</h3>
          <p className="muted">Join EduCat today and explore courses from expert teachers.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {!user && <NavLink className="btn" to="/register">Get Started</NavLink>}
            <NavLink className="btn secondary" to="/courses">Browse Courses</NavLink>
          </div>
        </div>
      </section>
    </div>
  )
}


