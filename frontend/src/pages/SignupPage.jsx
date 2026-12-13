/**
 * pages/SignupPage.jsx
 * Redesigned sign-up page — vertical layout, full-width inputs, stronger visual polish.
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../api/apiClient'
import { useAuth } from '../context/AuthContext'

export default function SignupPage() {
  const navigate  = useNavigate()
  const { login } = useAuth()

  const [form, setForm] = useState({
    username: '', email: '', password: '', confirm: '',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await registerUser(form.username, form.email, form.password)
      login(res.access_token, res.user)
      navigate('/app', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.page}>
      {/* Decorative blobs */}
      <div style={s.blob1} />
      <div style={s.blob2} />

      <div style={s.wrapper}>
        {/* Left panel — branding */}
        <div style={s.left}>
          <div style={s.logoRow}>
            <div style={s.logoIcon}>
              <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="12" r="6" stroke="white" strokeWidth="2.2"/>
                <path d="M6 28c0-5.5 4.5-10 10-10s10 4.5 10 10" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
                <path d="M4 4h4M4 4v4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <path d="M28 4h-4M28 4v4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <path d="M4 28h4M4 28v-4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <path d="M28 28h-4M28 28v-4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <span style={s.brand}>LookUp</span>
          </div>

          <h2 style={s.leftTitle}>AI-powered face recognition, built for you</h2>
          <p style={s.leftSub}>Your personal gallery, your private data. No sharing, no overlapping.</p>

          <div style={s.features}>
            {[
              { icon: '🔐', text: 'JWT secured authentication' },
              { icon: '🧠', text: 'ArcFace 512-D embeddings' },
              { icon: '📁', text: 'Private per-user gallery' },
              { icon: '⚡', text: 'Results in under 2 seconds' },
            ].map(f => (
              <div key={f.text} style={s.featureRow}>
                <span style={s.featureIcon}>{f.icon}</span>
                <span style={s.featureText}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel — form */}
        <div style={s.card}>
          <h1 style={s.title}>Create your account</h1>
          <p style={s.subtitle}>Free forever — no credit card needed</p>

          <form onSubmit={handleSubmit} style={s.form}>

            <Field label="Username" id="username">
              <input
                id="username"
                type="text"
                value={form.username}
                onChange={set('username')}
                placeholder="e.g. yug_patel"
                style={s.input}
                required
                autoComplete="username"
              />
            </Field>

            <Field label="Email address" id="email">
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="you@example.com"
                style={s.input}
                required
                autoComplete="email"
              />
            </Field>

            <Field label="Password" id="password" hint="Minimum 6 characters">
              <input
                id="password"
                type="password"
                value={form.password}
                onChange={set('password')}
                placeholder="Create a strong password"
                style={s.input}
                required
                autoComplete="new-password"
              />
              {/* Strength bar */}
              {form.password.length > 0 && (
                <div style={s.strengthWrap}>
                  <div style={{
                    ...s.strengthBar,
                    width: `${Math.min(form.password.length / 12 * 100, 100)}%`,
                    background: form.password.length < 6
                      ? '#ef4444'
                      : form.password.length < 10
                      ? '#f59e0b'
                      : '#22c55e',
                  }} />
                </div>
              )}
            </Field>

            <Field label="Confirm Password" id="confirm">
              <input
                id="confirm"
                type="password"
                value={form.confirm}
                onChange={set('confirm')}
                placeholder="Re-enter your password"
                style={{
                  ...s.input,
                  borderColor: form.confirm && form.confirm !== form.password
                    ? '#ef4444' : undefined,
                }}
                required
                autoComplete="new-password"
              />
              {form.confirm && form.confirm !== form.password && (
                <span style={s.matchWarn}>Passwords don't match</span>
              )}
            </Field>

            {error && (
              <div style={s.error}>
                <span>⚠️</span> {error}
              </div>
            )}

            <button type="submit" disabled={loading} style={s.btn}>
              {loading
                ? <><span style={s.spinner} />Creating account…</>
                : 'Create Account →'
              }
            </button>
          </form>

          <p style={s.footer}>
            Already have an account?{' '}
            <Link to="/login" style={s.link}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function Field({ label, id, hint, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <label htmlFor={id} style={fld.label}>{label}</label>
        {hint && <span style={fld.hint}>{hint}</span>}
      </div>
      {children}
    </div>
  )
}

const fld = {
  label: { fontSize: 13, fontWeight: 600, color: '#374151' },
  hint:  { fontSize: 11, color: '#9ca3af' },
}

const s = {
  page: {
    minHeight: '100vh',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'linear-gradient(135deg, #eef2ff 0%, #faf5ff 50%, #eff6ff 100%)',
    padding: '32px 16px',
    position: 'relative', overflow: 'hidden',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  blob1: {
    position: 'absolute', top: '-15%', right: '-8%',
    width: 500, height: 500, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  blob2: {
    position: 'absolute', bottom: '-15%', left: '-8%',
    width: 450, height: 450, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(124,58,237,0.14) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  wrapper: {
    display: 'flex', gap: 0,
    width: '100%', maxWidth: 900,
    borderRadius: 24,
    overflow: 'hidden',
    boxShadow: '0 32px 80px rgba(99,102,241,0.18)',
    position: 'relative', zIndex: 1,
  },
  /* ── Left panel ── */
  left: {
    flex: '0 0 340px',
    background: 'linear-gradient(160deg, #4f46e5 0%, #7c3aed 100%)',
    padding: '44px 36px',
    display: 'flex', flexDirection: 'column',
    color: '#fff',
  },
  logoRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 },
  logoIcon: {
    width: 48, height: 48, borderRadius: 14,
    background: 'rgba(255,255,255,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  brand: { fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' },
  leftTitle: {
    fontSize: 20, fontWeight: 700, lineHeight: 1.4,
    margin: '0 0 12px', color: '#fff',
  },
  leftSub: {
    fontSize: 13, color: 'rgba(255,255,255,0.75)',
    lineHeight: 1.6, margin: '0 0 36px',
  },
  features: { display: 'flex', flexDirection: 'column', gap: 16, marginTop: 'auto' },
  featureRow: { display: 'flex', alignItems: 'center', gap: 12 },
  featureIcon: {
    width: 36, height: 36,
    background: 'rgba(255,255,255,0.15)',
    borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 17, flexShrink: 0,
  },
  featureText: { fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: 500 },

  /* ── Right panel (form card) ── */
  card: {
    flex: 1,
    background: '#fff',
    padding: '44px 40px',
    display: 'flex', flexDirection: 'column',
  },
  title:    { fontSize: 26, fontWeight: 800, color: '#111827', margin: '0 0 6px' },
  subtitle: { fontSize: 14, color: '#6b7280', margin: '0 0 28px' },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  input: {
    width: '100%', padding: '12px 14px', fontSize: 14,
    border: '1.5px solid #e5e7eb', borderRadius: 10,
    outline: 'none', color: '#111827', background: '#fff',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    fontFamily: 'inherit',
  },
  strengthWrap: {
    height: 3, background: '#f3f4f6',
    borderRadius: 99, overflow: 'hidden', marginTop: 4,
  },
  strengthBar: {
    height: '100%', borderRadius: 99,
    transition: 'width 0.3s, background 0.3s',
  },
  matchWarn: { fontSize: 12, color: '#ef4444', marginTop: 2 },
  error: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: '#fef2f2', border: '1.5px solid #fca5a5',
    borderRadius: 10, padding: '11px 14px',
    fontSize: 13, color: '#dc2626', fontWeight: 500,
  },
  btn: {
    padding: '14px', fontSize: 15, fontWeight: 700,
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    color: '#fff', border: 'none', borderRadius: 10,
    cursor: 'pointer', marginTop: 4,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    boxShadow: '0 4px 24px rgba(99,102,241,0.4)',
    transition: 'opacity 0.2s, transform 0.15s',
    fontFamily: 'inherit',
  },
  spinner: {
    width: 16, height: 16,
    border: '2.5px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'spin 0.7s linear infinite',
  },
  footer: { textAlign: 'center', fontSize: 13, color: '#6b7280', marginTop: 24 },
  link:   { color: '#4f46e5', fontWeight: 700, textDecoration: 'none' },
}
