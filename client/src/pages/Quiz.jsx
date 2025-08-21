import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../lib/api.js'

export default function Quiz() {
  const { id } = useParams() // course id
  const navigate = useNavigate()
  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { load() }, [id])
  async function load() {
    setError('')
    try {
      const { data } = await api.get('/quiz/' + id, { params: { _t: Date.now() } })
      setQuiz(data)
      setAnswers(new Array((data.questions || []).length).fill(-1))
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load quiz')
    }
  }

  async function submit() {
    setError('')
    try {
      const { data } = await api.post('/quiz/' + id + '/submit', { answers })
      setResult(data)
    } catch (e) {
      setError(e.response?.data?.message || 'Submit failed')
    }
  }

  if (error) return <div className="card" style={{ borderColor: 'tomato' }}>{error}</div>
  if (!quiz) return <div>Loading...</div>

  if (result) {
    return (
      <div className="card">
        <h3>Quiz Result</h3>
        <p className="muted">Score: {result.correct}/{result.total} ({result.percent}%)</p>
        <p>{result.passed ? 'Passed 🎉' : 'Not passed'}</p>
        {result.passed && <button className="btn" onClick={() => navigate(`/certificate/${id}`)}>View Certificate</button>}
        <button className="btn secondary" style={{ marginLeft: 8 }} onClick={() => navigate('/courses/' + id)}>Back to course</button>
      </div>
    )
  }

  return (
    <div className="card">
      <h3>Quiz</h3>
      <p className="muted">Pass percentage: {quiz.passPercent}%</p>
      <div className="grid">
        {quiz.questions.map((q, idx) => (
          <div key={q._id} className="card">
            <div style={{ fontWeight: 600 }}>{idx + 1}. {q.text}</div>
            {q.options.map((opt, oi) => (
              <label key={oi} style={{ display: 'block', marginTop: 6 }}>
                <input type="radio" name={`q${idx}`} checked={answers[idx] === oi} onChange={() => setAnswers(prev => { const x = [...prev]; x[idx] = oi; return x })} /> {opt}
              </label>
            ))}
          </div>
        ))}
      </div>
      <button className="btn" onClick={submit} style={{ marginTop: 12 }} disabled={!quiz.questions?.length}>Submit</button>
    </div>
  )
}


