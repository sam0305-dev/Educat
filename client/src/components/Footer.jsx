import React from 'react'

export default function Footer() {
	return (
		<footer style={{ borderTop: '1px solid var(--border)', background: 'var(--card)' }}>
			<div className="container" style={{ padding: '12px 16px' }}>
				<div className="footer-grid">
					<div>
						<div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
							<img src={document.documentElement.getAttribute('data-theme') === 'dark' ? '/logo-dark.svg' : '/logo.svg'} alt="EduCat" style={{ height: 24 }} />
							<strong>EduCat</strong>
						</div>
						<div className="muted">Learn. Teach. Grow.</div>
					</div>
					<div>
						<strong>Explore</strong>
						<div><a href="/courses">Courses</a></div>
						<div><a href="/register">Register</a></div>
						<div><a href="/login">Login</a></div>
					</div>
					<div>
						<strong>Resources</strong>
						<div className="muted">Certificates</div>
						<div className="muted">Quizzes</div>
						<div className="muted">Uploads</div>
					</div>
					<div>
						<strong>Contact</strong>
						<div className="muted">support@educat.local</div>
					</div>
				</div>
				<div className="muted" style={{ marginTop: 8, textAlign: 'center' }}>© {new Date().getFullYear()} EduCat</div>
			</div>
		</footer>
	)
}


