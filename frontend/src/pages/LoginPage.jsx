/**
 * pages/LoginPage.jsx
 * Beautiful light-theme login page.
 * On success: saves JWT → redirects to /app
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../api/apiClient'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    setError(null)
    try {
      const res = await loginUser(email, password)
      login(res.access_token, res.user)
      navigate('/app', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.page} className="auth-page-bg">
      {/* Background blobs */}
      <div style={s.blob1} />
      <div style={s.blob2} />

      <div style={s.card} className="auth-card">
        {/* Logo */}
        <div style={s.logoRow}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="url(#lg)" />
            <circle cx="16" cy="13" r="5" stroke="white" strokeWidth="2" />
            <path d="M8 26c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <defs>
              <linearGradient id="lg" x1="0" y1="0" x2="32" y2="32">
                <stop stopColor="#4f46e5" />
                <stop offset="1" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
          </svg>
          <span style={s.logoText}>LookUp</span>
        </div>

        <h1 style={s.title}>Welcome back</h1>
        <p style={s.subtitle}>Sign in to your account to continue</p>

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.field}>
            <label style={s.label}>Email address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={s.input}
              className="auth-input"
              required
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              style={s.input}
              className="auth-input"
              required
            />
          </div>

          {error && <div style={s.error}>{error}</div>}

          <button type="submit" disabled={loading} style={s.btn}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p style={s.footer}>
          Don't have an account?{' '}
          <Link to="/signup" style={s.link}>Create one</Link>
        </p>
      </div>
    </div>
  )
}

const s = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 50%, #f0f9ff 100%)',
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
    fontFamily: 'var(--font-sans, Inter, sans-serif)',
  },
  blob1: {
    position: 'absolute', top: '-10%', right: '-5%',
    width: 400, height: 400,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  blob2: {
    position: 'absolute', bottom: '-10%', left: '-5%',
    width: 350, height: 350,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  card: {
    background: 'rgba(255,255,255,0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(99,102,241,0.15)',
    borderRadius: 20,
    padding: '40px 36px',
    width: '100%',
    maxWidth: 420,
    boxShadow: '0 20px 60px rgba(99,102,241,0.12)',
    position: 'relative',
    zIndex: 1,
    animation: 'fadeInUp 0.5s ease',
  },
  logoRow: {
    display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28,
  },
  logoText: {
    fontSize: 22, fontWeight: 800,
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  title: {
    fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px',
  },
  subtitle: {
    fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 28px',
  },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: {
    fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)',
  },
  input: {
    padding: '11px 14px', fontSize: 14,
    border: '1.5px solid var(--border)', borderRadius: 10,
    outline: 'none', color: 'var(--text-primary)',
    background: 'var(--bg-surface)',
    transition: 'border-color 0.2s',
  },
  error: {
    background: '#fef2f2', border: '1px solid #fca5a5',
    borderRadius: 8, padding: '10px 14px',
    fontSize: 13, color: '#dc2626',
  },
  btn: {
    padding: '13px', fontSize: 15, fontWeight: 700,
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    color: '#fff', border: 'none', borderRadius: 10,
    cursor: 'pointer', marginTop: 4,
    transition: 'opacity 0.2s, transform 0.15s',
    boxShadow: '0 4px 20px rgba(99,102,241,0.35)',
  },
  footer: { textAlign: 'center', fontSize: 13, color: 'var(--text-muted)', marginTop: 24 },
  link: { color: '#4f46e5', fontWeight: 600, textDecoration: 'none' },
}
