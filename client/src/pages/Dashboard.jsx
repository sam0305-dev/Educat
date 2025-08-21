import React, { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../App.jsx'
import { api } from '../lib/api.js'

export default function Dashboard() {
  const { user } = useContext(AuthContext)
  const [data, setData] = useState(null)
  const [users, setUsers] = useState([])
  const [newCourse, setNewCourse] = useState({ title: '', description: '' })

  useEffect(() => {
    if (!user) return
    fetchData()
    // eslint-disable-next-line
  }, [user])

  async function fetchData() {
    if (user.role === 'admin') {
      const { data } = await api.get('/dashboard/admin')
      setData(data)
      const usersRes = await api.get('/users')
      setUsers(usersRes.data)
    } else if (user.role === 'teacher') {
      const { data } = await api.get('/dashboard/teacher')
      setData(data)
    } else {
      const { data } = await api.get('/dashboard/student')
      setData(data)
    }
  }

  async function createCourse() {
    if (!newCourse.title) return
    await api.post('/courses', newCourse)
    setNewCourse({ title: '', description: '' })
    await fetchData()
  }

  if (!user) return <div>Please login</div>
  if (!data) return <div>Loading...</div>

  if (user.role === 'admin') {
    return (
      <div>
        <h2>Admin Dashboard</h2>
        <div className="grid">
          <div className="card"><b>Users</b><div>{data.userCount}</div></div>
          <div className="card"><b>Courses</b><div>{data.courseCount}</div></div>
          <div className="card"><b>Enrollments</b><div>{data.enrollCount}</div></div>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <div className="col card">
            <h3>Recent Users</h3>
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
              <tbody>
                {data.recentUsers.map(u => <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td></tr>)}
              </tbody>
            </table>
          </div>
          <div className="col card">
            <h3>Recent Activity</h3>
            <ul>
              {data.recentActivities.map(a => (
                <li key={a._id} className="muted">{a.user?.name} {a.type} {a.course ? ('in ' + a.course.title) : ''}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="card" style={{ marginTop: 12 }}>
          <h3>All Users</h3>
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select className="input" value={u.role} onChange={(e) => setUsers(prev => prev.map(x => x._id === u._id ? { ...x, role: e.target.value } : x))}>
                      <option value="student">student</option>
                      <option value="teacher">teacher</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="muted">{new Date(u.joinedAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn secondary" onClick={async () => { await api.put('/users/' + u._id, { role: u.role }); }}>Save</button>
                    <button className="btn secondary" style={{ marginLeft: 6 }} onClick={async () => { if (!confirm('Delete user?')) return; await api.delete('/users/' + u._id); setUsers(users.filter(x => x._id !== u._id)); }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  if (user.role === 'teacher') {
    return (
      <div>
        <h2>Teacher Dashboard</h2>
        <div className="card" style={{ marginBottom: 12 }}>
          <div className="row">
            <input className="input col" placeholder="Course title" value={newCourse.title} onChange={(e) => setNewCourse(v => ({ ...v, title: e.target.value }))} />
            <input className="input col" placeholder="Description" value={newCourse.description} onChange={(e) => setNewCourse(v => ({ ...v, description: e.target.value }))} />
            <button className="btn" onClick={createCourse}>Create Course</button>
          </div>
        </div>
        <div className="grid">
          {data.courses.map(c => (
            <div key={c._id} className="card">
              <h3>{c.title}</h3>
              <p className="muted">{c.description}</p>
              <div className="row">
                <Link className="btn" to={'/courses/' + c._id}>Open</Link>
                <span className="muted">Enrolled: {data.stats[c._id]?.total || 0} | Completed: {data.stats[c._id]?.completed || 0} | Views: {c.totalViews || 0}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // student
  return (
    <div>
      <h2>Student Dashboard</h2>
      <div className="grid">
        {data.enrollments.map(e => {
          const total = (e.course?.contents || []).length || 0
          const completedCount = total ? Object.values(e.progressByContentId || {}).filter(Boolean).length : 0
          const percent = total ? Math.round((completedCount / total) * 100) : 0
          return (
          <div key={e._id} className="card">
            <h3>{e.course?.title}</h3>
            <p className="muted">{e.course?.description}</p>
            <div className="row">
              <Link className="btn" to={'/courses/' + e.course?._id}>Continue</Link>
              <span className="muted">Progress: {percent}% ({completedCount}/{total})</span>
            </div>
          </div>
          )
        })}
      </div>
    </div>
  )
}


