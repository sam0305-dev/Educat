import React, { useContext, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { AuthContext } from '../App.jsx'

export default function Courses() {
  const [q, setQ] = useState('')
  const [courses, setCourses] = useState([])
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()

  useEffect(() => { fetchCourses() }, [])

  async function fetchCourses() {
    const { data } = await api.get('/courses', { params: { q } })
    setCourses(data)
  }

  function onOpen(course) {
    // If not logged in, redirect to login
    if (!user) {
      navigate('/login')
    } else {
      navigate('/courses/' + course._id)
    }
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="row">
          <input className="input col" placeholder="Search courses" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn" onClick={fetchCourses}>Search</button>
          {user && user.role !== 'student' && <Link className="btn secondary" to="/dashboard">Create Course</Link>}
        </div>
      </div>
      <div className="grid">
        {courses.map(c => (
          <div key={c._id} className="card">
            <h3>{c.title}</h3>
            <p className="muted">{c.description}</p>
            <p className="muted">By {c.teacher?.name}</p>
            <button className="btn" onClick={() => onOpen(c)}>Open</button>
          </div>
        ))}
      </div>
    </div>
  )
}


