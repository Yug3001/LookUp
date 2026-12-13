/**
 * components/ProfileModal.jsx
 * A slide-in profile panel that appears when the user clicks their avatar/name.
 * Features:
 *   - Profile overview (avatar, username, email, member since)
 *   - Change Username form
 *   - Change Password form (min 6 chars, alphanumeric enforced)
 *   - All changes saved to the backend DB via PATCH /api/auth/me
 */

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'

const API = '/api'

/* ── Inline SVG icons ─────────────────────────────────────────── */
const IconUser   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
const IconLock   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
const IconEye    = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
const IconEyeOff = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
const IconClose  = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IconCheck  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>

/* ── Helpers ─────────────────────────────────────────────────── */
function isAlphanumeric(str) {
  return /^[a-zA-Z0-9]+$/.test(str)
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
}

/* ── Password strength bar ───────────────────────────────────── */
function StrengthBar({ password }) {
  if (!password) return null
  const hasUpper  = /[A-Z]/.test(password)
  const hasLower  = /[a-z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  const hasLen    = password.length >= 6
  const score     = [hasLen, hasUpper, hasLower, hasNumber].filter(Boolean).length

  const colors = ['#ef4444', '#f59e0b', '#3b82f6', '#22c55e']
  const labels = ['Weak', 'Fair', 'Good', 'Strong']

  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{
            flex: 1, height: 3, borderRadius: 2,
            background: i < score ? colors[score - 1] : 'var(--border)',
            transition: 'background 0.3s',
          }} />
        ))}
      </div>
      <div style={{ fontSize: 11, color: score > 0 ? colors[score - 1] : 'var(--text-muted)', fontWeight: 600 }}>
        {score > 0 ? labels[score - 1] : ''}
      </div>
    </div>
  )
}

/* ── Main component ──────────────────────────────────────────── */
export default function ProfileModal({ open, onClose }) {
  const { user, token, login } = useAuth()
  const panelRef = useRef(null)

  /* active tab: 'overview' | 'username' | 'password' */
  const [tab, setTab] = useState('overview')

  /* username form */
  const [newUsername, setNewUsername] = useState('')
  const [usnLoading,  setUsnLoading]  = useState(false)
  const [usnMsg,      setUsnMsg]      = useState(null)   // {type:'ok'|'err', text}

  /* password form */
  const [curPass,  setCurPass]  = useState('')
  const [newPass,  setNewPass]  = useState('')
  const [showCur,  setShowCur]  = useState(false)
  const [showNew,  setShowNew]  = useState(false)
  const [pwdLoading, setPwdLoading] = useState(false)
  const [pwdMsg,     setPwdMsg]     = useState(null)

  /* Reset when opening */
  useEffect(() => {
    if (open) {
      setTab('overview')
      setNewUsername('')
      setUsnMsg(null)
      setCurPass(''); setNewPass('')
      setPwdMsg(null)
    }
  }, [open])

  /* Close on outside click */
  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, onClose])

  /* Close on Escape */
  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!user) return null

  /* ── PATCH /api/auth/me ───────────────────────────────────── */
  async function patchProfile(body) {
    const res = await fetch(`${API}/auth/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const data = await res.json()
      throw new Error(data.detail || 'Request failed')
    }
    return res.json()
  }

  /* ── Handle username change ──────────────────────────────── */
  async function handleUsernameChange(e) {
    e.preventDefault()
    setUsnMsg(null)
    const trimmed = newUsername.trim()
    if (!trimmed) return setUsnMsg({ type: 'err', text: 'Username cannot be empty.' })
    if (trimmed === user.username) return setUsnMsg({ type: 'err', text: 'This is already your username.' })
    setUsnLoading(true)
    try {
      await patchProfile({ username: trimmed })
      // Update AuthContext so Navbar reflects new name instantly
      login(token, { ...user, username: trimmed })
      setUsnMsg({ type: 'ok', text: 'Username updated successfully!' })
      setNewUsername('')
    } catch (err) {
      setUsnMsg({ type: 'err', text: err.message })
    } finally {
      setUsnLoading(false)
    }
  }

  /* ── Handle password change ──────────────────────────────── */
  async function handlePasswordChange(e) {
    e.preventDefault()
    setPwdMsg(null)

    if (!curPass) return setPwdMsg({ type: 'err', text: 'Please enter your current password.' })
    if (newPass.length < 6)              return setPwdMsg({ type: 'err', text: 'New password must be at least 6 characters.' })
    if (!isAlphanumeric(newPass))        return setPwdMsg({ type: 'err', text: 'Password must contain only letters and numbers (alphanumeric).' })
    if (newPass === curPass)             return setPwdMsg({ type: 'err', text: 'New password must be different from current password.' })

    setPwdLoading(true)
    try {
      await patchProfile({ current_password: curPass, new_password: newPass })
      setPwdMsg({ type: 'ok', text: 'Password changed successfully!' })
      setCurPass(''); setNewPass('')
    } catch (err) {
      setPwdMsg({ type: 'err', text: err.message })
    } finally {
      setPwdLoading(false)
    }
  }

  /* ── Render ──────────────────────────────────────────────── */
  const tabs = [
    { id: 'overview', label: 'Profile',         icon: <IconUser /> },
    { id: 'username', label: 'Change Username', icon: <IconUser /> },
    { id: 'password', label: 'Change Password', icon: <IconLock /> },
  ]

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          ...s.backdrop,
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
        }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        style={{
          ...s.panel,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Profile settings"
      >
        {/* Header */}
        <div style={s.header}>
          <div style={s.headerLeft}>
            <div style={s.bigAvatar}>
              {user.username?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <div style={s.headerName}>{user.username}</div>
              <div style={s.headerEmail}>{user.email}</div>
            </div>
          </div>
          <button onClick={onClose} style={s.closeBtn} aria-label="Close profile">
            <IconClose />
          </button>
        </div>

        {/* Tab bar */}
        <div style={s.tabBar}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setUsnMsg(null); setPwdMsg(null) }}
              style={{
                ...s.tabBtn,
                color:      tab === t.id ? 'var(--accent)'     : 'var(--text-secondary)',
                background: tab === t.id ? 'var(--accent-dim)' : 'transparent',
                borderBottom: tab === t.id ? '2px solid var(--accent)' : '2px solid transparent',
                fontWeight: tab === t.id ? 700 : 500,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {t.icon} {t.label}
              </span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={s.body}>

          {/* ── Overview Tab ── */}
          {tab === 'overview' && (
            <div style={s.section}>
              <div style={s.infoGrid}>
                <InfoRow label="Username"     value={user.username} />
                <InfoRow label="Email"        value={user.email} />
                <InfoRow label="Member Since" value={formatDate(user.created_at)} />
                <InfoRow label="Last Updated" value={formatDate(user.updated_at)} />
              </div>

              <div style={s.divider} />

              <div style={s.actionCards}>
                <button
                  style={s.actionCard}
                  onClick={() => setTab('username')}
                >
                  <div style={s.actionCardIcon}><IconUser /></div>
                  <div>
                    <div style={s.actionCardTitle}>Change Username</div>
                    <div style={s.actionCardSub}>Update your display name</div>
                  </div>
                  <span style={s.actionCardArrow}>→</span>
                </button>

                <button
                  style={s.actionCard}
                  onClick={() => setTab('password')}
                >
                  <div style={s.actionCardIcon}><IconLock /></div>
                  <div>
                    <div style={s.actionCardTitle}>Change Password</div>
                    <div style={s.actionCardSub}>Update your login password</div>
                  </div>
                  <span style={s.actionCardArrow}>→</span>
                </button>
              </div>
            </div>
          )}

          {/* ── Change Username Tab ── */}
          {tab === 'username' && (
            <div style={s.section}>
              <div style={s.formTitle}>Change Username</div>
              <div style={s.formSub}>Choose a unique display name for your account.</div>

              <form onSubmit={handleUsernameChange} style={s.form}>
                <label style={s.label}>Current Username</label>
                <div style={{ ...s.input, background: 'var(--bg-base)', color: 'var(--text-muted)', cursor: 'not-allowed' }}>
                  {user.username}
                </div>

                <label style={{ ...s.label, marginTop: 16 }}>New Username</label>
                <input
                  style={s.input}
                  type="text"
                  value={newUsername}
                  onChange={e => setNewUsername(e.target.value)}
                  placeholder="Enter new username…"
                  autoComplete="username"
                  maxLength={32}
                />

                {usnMsg && (
                  <div style={{ ...s.msg, ...(usnMsg.type === 'ok' ? s.msgOk : s.msgErr) }}>
                    {usnMsg.type === 'ok' && <IconCheck />} {usnMsg.text}
                  </div>
                )}

                <button
                  type="submit"
                  style={{ ...s.submitBtn, opacity: usnLoading ? 0.7 : 1 }}
                  disabled={usnLoading}
                >
                  {usnLoading ? 'Saving…' : 'Save Username'}
                </button>
              </form>
            </div>
          )}

          {/* ── Change Password Tab ── */}
          {tab === 'password' && (
            <div style={s.section}>
              <div style={s.formTitle}>Change Password</div>
              <div style={s.formSub}>Minimum 6 characters, letters and numbers only.</div>

              <form onSubmit={handlePasswordChange} style={s.form}>
                <label style={s.label}>Current Password</label>
                <div style={s.passwordWrap}>
                  <input
                    style={{ ...s.input, paddingRight: 40 }}
                    type={showCur ? 'text' : 'password'}
                    value={curPass}
                    onChange={e => setCurPass(e.target.value)}
                    placeholder="Enter current password…"
                    autoComplete="current-password"
                  />
                  <button type="button" style={s.eyeBtn} onClick={() => setShowCur(v => !v)} tabIndex={-1}>
                    {showCur ? <IconEyeOff /> : <IconEye />}
                  </button>
                </div>

                <label style={{ ...s.label, marginTop: 16 }}>New Password</label>
                <div style={s.passwordWrap}>
                  <input
                    style={{ ...s.input, paddingRight: 40 }}
                    type={showNew ? 'text' : 'password'}
                    value={newPass}
                    onChange={e => {
                      // Only allow alphanumeric input
                      const val = e.target.value.replace(/[^a-zA-Z0-9]/g, '')
                      setNewPass(val)
                    }}
                    placeholder="Min 6 alphanumeric characters…"
                    autoComplete="new-password"
                    maxLength={64}
                  />
                  <button type="button" style={s.eyeBtn} onClick={() => setShowNew(v => !v)} tabIndex={-1}>
                    {showNew ? <IconEyeOff /> : <IconEye />}
                  </button>
                </div>
                <StrengthBar password={newPass} />

                {/* Requirements checklist */}
                <div style={s.requirements}>
                  <Req met={newPass.length >= 6}        text="At least 6 characters" />
                  <Req met={/[a-zA-Z]/.test(newPass)}   text="Contains letters" />
                  <Req met={/[0-9]/.test(newPass)}       text="Contains numbers" />
                </div>

                {pwdMsg && (
                  <div style={{ ...s.msg, ...(pwdMsg.type === 'ok' ? s.msgOk : s.msgErr) }}>
                    {pwdMsg.type === 'ok' && <IconCheck />} {pwdMsg.text}
                  </div>
                )}

                <button
                  type="submit"
                  style={{ ...s.submitBtn, opacity: pwdLoading ? 0.7 : 1 }}
                  disabled={pwdLoading}
                >
                  {pwdLoading ? 'Updating…' : 'Update Password'}
                </button>
              </form>
            </div>
          )}

        </div>
      </div>
    </>
  )
}

/* ── Small sub-components ────────────────────────────────────── */
function InfoRow({ label, value }) {
  return (
    <div style={s.infoRow}>
      <span style={s.infoLabel}>{label}</span>
      <span style={s.infoValue}>{value || '—'}</span>
    </div>
  )
}

function Req({ met, text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: met ? '#22c55e' : 'var(--text-muted)', transition: 'color 0.2s' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 14, height: 14, borderRadius: '50%', background: met ? '#22c55e22' : 'var(--border)', transition: 'background 0.2s' }}>
        {met && <IconCheck />}
      </span>
      {text}
    </div>
  )
}

/* ── Styles ──────────────────────────────────────────────────── */
const s = {
  backdrop: {
    position: 'fixed', inset: 0, zIndex: 900,
    background: 'rgba(0,0,0,0.45)',
    backdropFilter: 'blur(4px)',
    transition: 'opacity 0.28s ease',
  },
  panel: {
    position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 901,
    width: 'min(420px, 100vw)',
    background: 'var(--bg-surface)',
    borderLeft: '1px solid var(--border)',
    boxShadow: '-8px 0 40px rgba(0,0,0,0.18)',
    display: 'flex', flexDirection: 'column',
    transition: 'transform 0.32s cubic-bezier(0.4,0,0.2,1)',
    overflowY: 'auto',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '24px 24px 20px',
    borderBottom: '1px solid var(--border)',
    background: 'linear-gradient(135deg, var(--accent-dim) 0%, transparent 100%)',
    flexShrink: 0,
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 14 },
  bigAvatar: {
    width: 56, height: 56, borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--accent), #7c3aed)',
    color: '#fff', fontSize: 22, fontWeight: 800,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 4px 16px rgba(59,110,248,0.3)',
    flexShrink: 0,
  },
  headerName: {
    fontSize: 17, fontWeight: 700,
    color: 'var(--text-primary)', letterSpacing: '-0.01em',
  },
  headerEmail: {
    fontSize: 13, color: 'var(--text-muted)', marginTop: 2,
  },
  closeBtn: {
    background: 'var(--bg-base)', border: '1px solid var(--border)',
    borderRadius: '50%', width: 36, height: 36,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', color: 'var(--text-secondary)',
    transition: 'all 0.15s', flexShrink: 0,
  },
  tabBar: {
    display: 'flex', borderBottom: '1px solid var(--border)',
    padding: '0 12px', overflowX: 'auto', flexShrink: 0,
    scrollbarWidth: 'none',
  },
  tabBtn: {
    padding: '12px 14px', background: 'none', border: 'none',
    cursor: 'pointer', fontSize: 13, transition: 'all 0.18s',
    whiteSpace: 'nowrap', borderBottom: '2px solid transparent',
  },
  body: { flex: 1, overflowY: 'auto', padding: '24px' },
  section: {},
  infoGrid: { display: 'flex', flexDirection: 'column', gap: 0 },
  infoRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 0', borderBottom: '1px solid var(--border)',
  },
  infoLabel: { fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 },
  infoValue: { fontSize: 13, color: 'var(--text-primary)', fontWeight: 600, textAlign: 'right', maxWidth: '60%', wordBreak: 'break-all' },
  divider: { height: 1, background: 'var(--border)', margin: '20px 0' },
  actionCards: { display: 'flex', flexDirection: 'column', gap: 10 },
  actionCard: {
    display: 'flex', alignItems: 'center', gap: 14,
    padding: '14px 16px', borderRadius: 'var(--radius-md)',
    border: '1.5px solid var(--border)', background: 'var(--bg-base)',
    cursor: 'pointer', width: '100%', textAlign: 'left',
    transition: 'all 0.18s',
    color: 'var(--text-primary)',
  },
  actionCardIcon: {
    width: 36, height: 36, borderRadius: '10px',
    background: 'var(--accent-dim)', border: '1px solid var(--accent-glow)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--accent)', flexShrink: 0,
  },
  actionCardTitle: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' },
  actionCardSub:   { fontSize: 12, color: 'var(--text-muted)', marginTop: 2 },
  actionCardArrow: { marginLeft: 'auto', fontSize: 16, color: 'var(--text-muted)' },
  formTitle: { fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 },
  formSub:   { fontSize: 13, color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.5 },
  form: { display: 'flex', flexDirection: 'column', gap: 4 },
  label: { fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 },
  input: {
    width: '100%', padding: '10px 14px',
    border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-base)', color: 'var(--text-primary)',
    fontSize: 14, outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.18s',
    fontFamily: 'var(--font-sans)',
  },
  passwordWrap: { position: 'relative' },
  eyeBtn: {
    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
    background: 'none', border: 'none', cursor: 'pointer',
    color: 'var(--text-muted)', display: 'flex', padding: 2,
  },
  requirements: { display: 'flex', flexDirection: 'column', gap: 4, marginTop: 10 },
  msg: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '10px 14px', borderRadius: 'var(--radius-sm)',
    fontSize: 13, fontWeight: 500, marginTop: 8,
  },
  msgOk:  { background: '#16a34a22', color: '#22c55e', border: '1px solid #22c55e44' },
  msgErr: { background: '#dc262622', color: '#f87171', border: '1px solid #f8717144' },
  submitBtn: {
    marginTop: 16, padding: '11px 20px',
    background: 'linear-gradient(135deg, var(--accent), #7c3aed)',
    color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)',
    fontSize: 14, fontWeight: 700, cursor: 'pointer',
    boxShadow: '0 2px 10px rgba(59,110,248,0.3)',
    transition: 'all 0.18s', letterSpacing: '0.01em',
  },
}
