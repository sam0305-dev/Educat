import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api.js'

export default function Certificate() {
  const { id } = useParams() // course id
  const [cert, setCert] = useState(null)
  const canvasRef = useRef(null)

  useEffect(() => { load() }, [id])
  async function load() {
    const { data } = await api.get('/quiz/' + id + '/certificate')
    setCert(data)
  }

  useEffect(() => { if (cert) draw(cert) }, [cert])

  function draw(certData) {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    const w = (c.width = 900), h = (c.height = 600)
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#f5a300'
    ctx.lineWidth = 6
    ctx.strokeRect(20, 20, w - 40, h - 40)
    ctx.fillStyle = '#111c34'
    ctx.textAlign = 'center'
    ctx.font = 'bold 48px Segoe UI'
    ctx.fillText('Certificate of Completion', w / 2, 150)
    ctx.font = '28px Segoe UI'
    ctx.fillText('This certifies that', w / 2, 220)
    ctx.font = 'bold 40px Segoe UI'
    ctx.fillText((certData?.user?.name) || 'Student', w / 2, 280)
    ctx.font = '28px Segoe UI'
    ctx.fillText('has successfully completed the course', w / 2, 330)
    ctx.font = 'bold 36px Segoe UI'
    ctx.fillText((certData?.course?.title) || 'Course', w / 2, 380)
    ctx.font = '24px Segoe UI'
    ctx.fillText(`Score: ${certData?.scorePercent ?? 0}%`, w / 2, 430)
    ctx.fillText(new Date(certData?.issuedAt || Date.now()).toLocaleDateString(), w / 2, 470)
  }

  function download() {
    const url = canvasRef.current.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = 'certificate.png'
    a.click()
  }

  if (!cert) return <div>Loading...</div>
  return (
    <div className="card">
      <h3>Certificate</h3>
      <canvas ref={canvasRef} style={{ width: '100%', border: '1px solid #ddd' }} />
      <button className="btn" onClick={download} style={{ marginTop: 12 }}>Download</button>
    </div>
  )
}


