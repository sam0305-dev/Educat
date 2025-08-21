import React, { useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../lib/api.js'
import { AuthContext } from '../App.jsx'
import { FaTrash, FaPlus, FaYoutube, FaUpload, FaVideo, FaMusic, FaClipboardList, FaSearch, FaPlay, FaFileAlt, FaFilePdf, FaStickyNote, FaHeadphones } from 'react-icons/fa'

export default function CourseDetail() {
  const { id } = useParams()
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [enrolled, setEnrolled] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [ytQ, setYtQ] = useState('')
  const [ytResults, setYtResults] = useState([])
  const [quiz, setQuiz] = useState({ passPercent: 60, questions: [] })
  const [quizLoaded, setQuizLoaded] = useState(false)
  const [savingQuiz, setSavingQuiz] = useState(false)
  const [reviews, setReviews] = useState([])
  const [myReview, setMyReview] = useState({ rating: 5, comment: '' })
  const [activeTab, setActiveTab] = useState('info')
  const [contentTab, setContentTab] = useState('notes')
  const canEdit = useMemo(() => user && (user.role === 'admin' || user.id === course?.teacher?._id), [user, course])

  // Local modal states
  const [showNoteModal, setShowNoteModal] = useState(false)
  const [noteForm, setNoteForm] = useState({ title: '', text: '' })
  const [showYoutubeModal, setShowYoutubeModal] = useState(false)
  const [youtubeId, setYoutubeId] = useState('')
  const [showQuestionModal, setShowQuestionModal] = useState(false)
  const [questionForm, setQuestionForm] = useState({ text: '', options: ['', ''], correctIndex: 0, correctInput: '1' })
  const [formErrors, setFormErrors] = useState({ note: '', youtube: '', question: '' })

  useEffect(() => {
    if (!user) navigate('/login')
    else { fetchCourse(); if (user?.role !== 'student') loadQuiz(); loadReviews(); }
    // eslint-disable-next-line
  }, [id])

  async function fetchCourse() {
    const { data } = await api.get('/courses/' + id)
    setCourse(data)
  }

  async function enroll() {
    await api.post(`/courses/${id}/enroll`)
    setEnrolled(true)
  }

  async function markViewed(contentId) {
    await api.post(`/courses/${id}/view/${contentId}`)
    alert('Progress updated!')
  }

  async function onUpload(e, type) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const { data: up } = await api.post('/upload/file', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      const payload = { title: file.name, type }
      if (type === 'file') payload.fileUrl = up.fileUrl
      if (type === 'video') payload.videoUrl = up.fileUrl
      if (type === 'audio') payload.audioUrl = up.fileUrl
      await api.post(`/courses/${id}/contents`, payload)
      await fetchCourse()
    } finally {
      setUploading(false)
    }
  }

  async function submitNote() {
    if (!noteForm.title.trim()) {
      setFormErrors(e => ({ ...e, note: 'Title is required.' }))
      return
    }
    await api.post(`/courses/${id}/contents`, { title: noteForm.title.trim(), type: 'note', text: noteForm.text })
    setShowNoteModal(false)
    setNoteForm({ title: '', text: '' })
    setFormErrors(e => ({ ...e, note: '' }))
    await fetchCourse()
  }

  async function submitYoutube() {
    const yt = youtubeId.trim()
    if (!yt) {
      setFormErrors(e => ({ ...e, youtube: 'YouTube video ID is required.' }))
      return
    }
    await api.post(`/courses/${id}/contents`, { title: 'YouTube', type: 'youtube', youtubeId: yt })
    setShowYoutubeModal(false)
    setYoutubeId('')
    setFormErrors(e => ({ ...e, youtube: '' }))
    await fetchCourse()
  }

  async function searchYouTube() {
    if (!ytQ) return
    const { data } = await api.get('/youtube/search', { params: { q: ytQ } })
    setYtResults(data.results || [])
  }

  async function addYtFromResult(r) {
    await api.post(`/courses/${id}/contents`, { title: r.title, type: 'youtube', youtubeId: r.id })
    setYtResults([])
    setYtQ('')
    await fetchCourse()
  }

  async function loadQuiz() {
    try {
      const { data } = await api.get('/quiz/' + id)
      setQuiz({ passPercent: data.passPercent || 60, questions: data.questions || [] })
    } catch {}
    setQuizLoaded(true)
  }

  function addQuestionToQuiz() {
    const text = questionForm.text.trim()
    const options = questionForm.options.map(o => (o || '').trim()).filter(Boolean)
    if (!text) {
      setFormErrors(e => ({ ...e, question: 'Question text is required.' }))
      return
    }
    if (options.length < 2) {
      setFormErrors(e => ({ ...e, question: 'Please provide at least two options.' }))
      return
    }
    const idx1 = Math.min(Math.max(parseInt(questionForm.correctInput, 10) || 1, 1), options.length)
    const correctIndex = idx1 - 1
    setQuiz(q => ({ ...q, questions: [...q.questions, { text, options, correctIndex }] }))
    setShowQuestionModal(false)
    setQuestionForm({ text: '', options: ['', ''], correctIndex: 0, correctInput: '1' })
    setFormErrors(e => ({ ...e, question: '' }))
  }

  function removeQuestion(idx) {
    setQuiz(q => ({ ...q, questions: q.questions.filter((_, i) => i !== idx) }))
  }

  async function saveQuiz() {
    if (!quiz.questions.length) {
      alert('Please add at least one question before saving the quiz.')
      return
    }
    const clampedPass = Math.min(100, Math.max(1, Number(quiz.passPercent) || 0))
    const payload = { passPercent: clampedPass, questions: quiz.questions }
    setSavingQuiz(true)
    try {
      await api.post('/quiz/' + id, payload)
      if (clampedPass !== quiz.passPercent) setQuiz(q => ({ ...q, passPercent: clampedPass }))
      await loadQuiz()
      alert('Quiz saved')
    } finally {
      setSavingQuiz(false)
    }
  }

  async function loadReviews() {
    const { data } = await api.get('/reviews/' + id)
    setReviews(data)
  }

  async function saveReview() {
    await api.post('/reviews/' + id, myReview)
    setMyReview({ rating: 5, comment: '' })
    await loadReviews()
  }

  function StarInput({ value, onChange }) {
    return (
      <div style={{ display: 'flex', gap: 4, alignItems: 'center', whiteSpace: 'nowrap' }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            title={`${n} star${n > 1 ? 's' : ''}`}
            style={{
              background: 'transparent',
              border: 0,
              cursor: 'pointer',
              fontSize: 22,
              color: n <= value ? '#f5a300' : '#bbb',
              padding: 0,
              lineHeight: 1,
              width: 22
            }}
          >
            {n <= value ? '★' : '☆'}
          </button>
        ))}
      </div>
    )
  }

  function Stars({ value }) {
    return (
      <span className="muted" style={{ fontSize: 14 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} style={{ color: n <= value ? '#f5a300' : '#bbb' }}>{n <= value ? '★' : '☆'}</span>
        ))}
      </span>
    )
  }

  async function deleteCourse() {
    if (!confirm('Delete this course?')) return
    await api.delete('/courses/' + id)
    navigate('/courses')
  }

  async function deleteContent(contentId) {
    if (!confirm('Delete this content?')) return
    await api.delete(`/courses/${id}/contents/${contentId}`)
    await fetchCourse()
  }

  if (!course) return <div>Loading...</div>

  const notes = course.contents?.filter(c => c.type === 'note') || []
  const files = course.contents?.filter(c => c.type === 'file') || []
  const videos = course.contents?.filter(c => c.type === 'video' || c.type === 'youtube') || []
  const audios = course.contents?.filter(c => c.type === 'audio') || []

  return (
    <div>
      {/* Course Info */}
      <div className="card" style={{ marginBottom: 12 }}>
        <h2 style={{ marginBottom: 6 }}>{course.title}</h2>
        <p className="muted" style={{ marginTop: 0 }}>{course.description}</p>
        <div className="row" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
          {!enrolled && <button className="btn" onClick={enroll}><FaPlay style={{ marginRight: 8 }} />Enroll</button>}
          {canEdit && <button className="btn secondary" style={{ marginLeft: 8 }} onClick={deleteCourse}><FaTrash style={{ marginRight: 8 }} />Delete Course</button>}
          <button className="btn secondary" style={{ marginLeft: 8 }} onClick={() => navigate(`/quiz/${id}`)}><FaClipboardList style={{ marginRight: 8 }} />Take Quiz</button>
        </div>
        <div className="tabs" style={{ marginTop: 12 }}>
          <div className={`tab ${activeTab === 'info' ? 'active' : ''}`} onClick={() => setActiveTab('info')}>Course Info</div>
          {canEdit && <div className={`tab ${activeTab === 'contents' ? 'active' : ''}`} onClick={() => setActiveTab('contents')}>Manage Contents</div>}
          {canEdit && <div className={`tab ${activeTab === 'quiz' ? 'active' : ''}`} onClick={() => setActiveTab('quiz')}>Manage Quiz</div>}
        </div>
      </div>

      {/* Manage Contents */}
      {canEdit && activeTab === 'contents' && (
        <div className="card" style={{ marginBottom: 12 }}>
          <h3 style={{ marginTop: 0 }}>Manage Contents</h3>
          <div className="row" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="btn secondary" onClick={() => setShowNoteModal(true)} disabled={uploading}><FaPlus style={{ marginRight: 8 }} />Add Note</button>
            <button className="btn secondary" onClick={() => setShowYoutubeModal(true)} disabled={uploading}><FaYoutube style={{ marginRight: 8 }} />Add YouTube</button>
            <label className="btn secondary" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <FaUpload style={{ marginRight: 8 }} />Upload File
              <input type="file" style={{ display: 'none' }} onChange={(e) => onUpload(e, 'file')} />
            </label>
            <label className="btn secondary" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <FaVideo style={{ marginRight: 8 }} />Upload Video
              <input type="file" style={{ display: 'none' }} onChange={(e) => onUpload(e, 'video')} />
            </label>
            <label className="btn secondary" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <FaMusic style={{ marginRight: 8 }} />Upload Audio
              <input type="file" style={{ display: 'none' }} onChange={(e) => onUpload(e, 'audio')} />
            </label>
          </div>
          <div className="row" style={{ marginTop: 8 }}>
            <input className="input col" placeholder="Search YouTube" value={ytQ} onChange={(e) => setYtQ(e.target.value)} />
            <button className="btn" onClick={searchYouTube}><FaSearch style={{ marginRight: 8 }} />Search</button>
          </div>
          {!!ytResults.length && (
            <div className="grid" style={{ marginTop: 8 }}>
              {ytResults.map(r => (
                <div key={r.id} className="card">
                  {r.thumbnail && <img className="content-thumb" src={r.thumbnail} alt="thumb" />}
                  <div style={{ marginTop: 6 }}>
                    <div style={{ fontWeight: 600 }}>{r.title}</div>
                    <div className="muted">{r.channel}</div>
                    <button className="btn" style={{ marginTop: 6 }} onClick={() => addYtFromResult(r)}><FaPlus style={{ marginRight: 8 }} />Add</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Manage Quiz */}
      {canEdit && activeTab === 'quiz' && (
        <div className="card" style={{ marginBottom: 12 }}>
          <h3 style={{ marginTop: 0 }}>Manage Quiz</h3>
          <div className="row" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <input className="input" style={{ maxWidth: 160 }} value={quiz.passPercent} onChange={(e) => setQuiz(q => ({ ...q, passPercent: Number(e.target.value) || 0 }))} />
            <span className="muted">Pass %</span>
            <button className="btn" onClick={() => setShowQuestionModal(true)} style={{ marginLeft: 8 }}><FaPlus style={{ marginRight: 8 }} />Add Question</button>
            <button className="btn secondary" onClick={saveQuiz} disabled={!quiz.questions.length || savingQuiz}><FaClipboardList style={{ marginRight: 8 }} />Save Quiz</button>
          </div>
          {quizLoaded && (
            <div className="grid" style={{ marginTop: 8 }}>
              {quiz.questions.map((q, idx) => (
                <div className="card" key={idx}>
                  <div style={{ fontWeight: 600 }}>{idx + 1}. {q.text}</div>
                  <ul>
                    {q.options.map((o, oi) => (
                      <li key={oi} className="muted">{oi + 1}. {o}{oi === q.correctIndex ? ' ✓' : ''}</li>
                    ))}
                  </ul>
                  <button className="btn secondary" onClick={() => removeQuestion(idx)}>Remove</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Contents gallery grouped by type with tabs */}
      {activeTab === 'info' && (
        <div>
          <div className="content-tabs">
            <div className={`tab ${contentTab === 'notes' ? 'active' : ''}`} onClick={() => setContentTab('notes')}>📘 Notes</div>
            <div className={`tab ${contentTab === 'files' ? 'active' : ''}`} onClick={() => setContentTab('files')}>📂 Files</div>
            <div className={`tab ${contentTab === 'videos' ? 'active' : ''}`} onClick={() => setContentTab('videos')}>🎥 Videos</div>
            <div className={`tab ${contentTab === 'audio' ? 'active' : ''}`} onClick={() => setContentTab('audio')}>🎧 Audio</div>
          </div>

          {contentTab === 'notes' && (
            <div>
              <h3 style={{ marginTop: 8 }}>📘 Notes</h3>
              {notes.length === 0 ? (
                <div className="card muted">No notes yet{canEdit ? ' — add one from Manage Contents.' : ''}</div>
              ) : (
                <div className="grid">
                {notes.map(c => (
                  <div key={c._id} className="card">
                    <div className="content-thumb" style={{ display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg, #e4f0ff, #f4faff)' }}><FaStickyNote />
                    </div>
                    <h4 style={{ margin: '8px 0 4px' }}>{c.title}</h4>
                    <p className="muted" style={{ marginTop: 0 }}>{c.text}</p>
                    <div className="content-card-actions">
                      <span className="badge">Viewed {c.views} times</span>
                      {canEdit && <button className="btn secondary" onClick={() => deleteContent(c._id)}><FaTrash /> Remove</button>}
                    </div>
                  </div>
                ))}
              </div>) }
            </div>
          )}

          {contentTab === 'files' && (
            <div>
              <h3 style={{ marginTop: 8 }}>📂 Files</h3>
              {files.length === 0 ? (
                <div className="card muted">No files yet{canEdit ? ' — upload one from Manage Contents.' : ''}</div>
              ) : (
              <div className="grid">
                {files.map(c => (
                  <div key={c._id} className="card">
                    <div className="content-thumb" style={{ display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg, #e8f7ef, #f5fffb)' }}><FaFileAlt />
                    </div>
                    <h4 style={{ margin: '8px 0 4px' }}>{c.title}</h4>
                    <a className="btn secondary" href={c.fileUrl} target="_blank" rel="noreferrer">Download</a>
                    <div className="content-card-actions" style={{ marginTop: 8 }}>
                      <button className="btn" onClick={() => markViewed(c._id)}>Mark Viewed</button>
                      <span className="badge">Viewed {c.views} times</span>
                      {canEdit && <button className="btn secondary" onClick={() => deleteContent(c._id)}><FaTrash /> Remove</button>}
                    </div>
                  </div>
                ))}
              </div>) }
            </div>
          )}

          {contentTab === 'videos' && (
            <div>
              <h3 style={{ marginTop: 8 }}>🎥 Videos</h3>
              {videos.length === 0 ? (
                <div className="card muted">No videos yet{canEdit ? ' — upload a video or add a YouTube link.' : ''}</div>
              ) : (
              <div className="grid">
                {videos.map(c => (
                  <div key={c._id} className="card">
                    {c.type === 'video' && <video controls src={c.videoUrl} className="content-thumb" />}
                    {c.type === 'youtube' && (
                      <iframe title={c.title} width="100%" height="200" src={`https://www.youtube.com/embed/${c.youtubeId}`} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                    )}
                    <h4 style={{ margin: '8px 0 4px' }}>{c.title}</h4>
                    <div className="content-card-actions">
                      <button className="btn" onClick={() => markViewed(c._id)}>Mark Viewed</button>
                      <span className="badge">Viewed {c.views} times</span>
                      {canEdit && <button className="btn secondary" onClick={() => deleteContent(c._id)}><FaTrash /> Remove</button>}
                    </div>
                  </div>
                ))}
              </div>) }
            </div>
          )}

          {contentTab === 'audio' && (
            <div>
              <h3 style={{ marginTop: 8 }}>🎧 Audio</h3>
              {audios.length === 0 ? (
                <div className="card muted">No audio yet{canEdit ? ' — upload one from Manage Contents.' : ''}</div>
              ) : (
              <div className="grid">
                {audios.map(c => (
                  <div key={c._id} className="card">
                    <div style={{ paddingTop: 6 }}><audio controls src={c.audioUrl} style={{ width: '100%' }} /></div>
                    <h4 style={{ margin: '8px 0 4px' }}>{c.title}</h4>
                    <div className="content-card-actions">
                      <button className="btn" onClick={() => markViewed(c._id)}>Mark Viewed</button>
                      <span className="badge">Viewed {c.views} times</span>
                      {canEdit && <button className="btn secondary" onClick={() => deleteContent(c._id)}><FaTrash /> Remove</button>}
                    </div>
                  </div>
                ))}
              </div>) }
            </div>
          )}
        </div>
      )}

      {/* Reviews */}
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0 }}>Reviews</h3>
        {user && (
          <div className="row" style={{ marginBottom: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <StarInput value={myReview.rating} onChange={(n) => setMyReview(r => ({ ...r, rating: n }))} />
            <input className="input" placeholder="Write a comment" value={myReview.comment} onChange={(e) => setMyReview(r => ({ ...r, comment: e.target.value }))} />
            <button className="btn" onClick={saveReview}>Submit</button>
          </div>
        )}
        <div className="grid">
          {reviews.map(r => (
            <div key={r._id} className="card">
              <div style={{ fontWeight: 600 }}>{r.user?.name || 'User'}</div>
              <Stars value={r.rating} />
              <div>{r.comment}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      {showNoteModal && (
        <div className="modal-backdrop" onClick={() => setShowNoteModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add Note</h3>
            <div className="field">
              <label className="muted">Title</label>
              <input className="input" value={noteForm.title} onChange={(e) => setNoteForm(f => ({ ...f, title: e.target.value }))} placeholder="Note title" />
              {!!formErrors.note && <div className="error-text">{formErrors.note}</div>}
            </div>
            <div className="field">
              <label className="muted">Text</label>
              <textarea className="input" rows={4} value={noteForm.text} onChange={(e) => setNoteForm(f => ({ ...f, text: e.target.value }))} placeholder="Note text" />
            </div>
            <div className="modal-actions">
              <button className="btn secondary" onClick={() => setShowNoteModal(false)}>Cancel</button>
              <button className="btn" onClick={submitNote}>Add Note</button>
            </div>
          </div>
        </div>
      )}

      {showYoutubeModal && (
        <div className="modal-backdrop" onClick={() => setShowYoutubeModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add YouTube Video</h3>
            <div className="field">
              <label className="muted">Video ID</label>
              <input className="input" value={youtubeId} onChange={(e) => setYoutubeId(e.target.value)} placeholder="e.g., dQw4w9WgXcQ" />
              {!!formErrors.youtube && <div className="error-text">{formErrors.youtube}</div>}
            </div>
            <div className="modal-actions">
              <button className="btn secondary" onClick={() => setShowYoutubeModal(false)}>Cancel</button>
              <button className="btn" onClick={submitYoutube}>Add YouTube</button>
            </div>
          </div>
        </div>
      )}

      {showQuestionModal && (
        <div className="modal-backdrop" onClick={() => setShowQuestionModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add Quiz Question</h3>
            <div className="field">
              <label className="muted">Question</label>
              <input className="input" value={questionForm.text} onChange={(e) => setQuestionForm(f => ({ ...f, text: e.target.value }))} placeholder="Question text" />
              {!!formErrors.question && <div className="error-text">{formErrors.question}</div>}
            </div>
            <div className="field">
              <label className="muted">Options (min 2)</label>
              {[0,1,2,3].map((i) => (
                <input key={i} className="input" style={{ marginBottom: 6 }} value={questionForm.options[i] ?? ''} onChange={(e) => setQuestionForm(f => { const opts = [...(f.options||[])]; opts[i] = e.target.value; return { ...f, options: opts }; })} placeholder={`Option ${i+1}${i>1?' (optional)':''}`} />
              ))}
            </div>
            <div className="field">
              <label className="muted">Correct Option Index (1..n)</label>
              <input
                className="input"
                type="number"
                min="1"
                max={Math.max(1, questionForm.options.map(o => (o||'').trim()).filter(Boolean).length || 4)}
                value={questionForm.correctInput}
                onChange={(e) => setQuestionForm(f => ({ ...f, correctInput: e.target.value }))}
                onBlur={(e) => {
                  const total = questionForm.options.map(o => (o||'').trim()).filter(Boolean).length || 1
                  const n = Math.min(Math.max(parseInt(e.target.value, 10) || 1, 1), total)
                  setQuestionForm(f => ({ ...f, correctIndex: n - 1, correctInput: String(n) }))
                }}
              />
            </div>
            <div className="modal-actions">
              <button className="btn secondary" onClick={() => setShowQuestionModal(false)}>Cancel</button>
              <button className="btn" onClick={addQuestionToQuiz}>Add Question</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


