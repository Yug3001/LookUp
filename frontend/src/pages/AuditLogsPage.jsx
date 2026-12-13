/**
 * pages/AuditLogsPage.jsx
 * Shows the current user's full activity timeline:
 *   - Profile changes (password/username updates) from /api/auth/me/audit
 *   - All verification attempts from /api/users/me/history
 * Combined, sorted by timestamp (newest first).
 */

import { useState, useEffect } from 'react'
import { getMyAuditLog, getUploadHistory } from '../api/apiClient'

const IconList = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line>
  </svg>
)

const IconUser = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>
  </svg>
)

const IconSearch = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
)

const IconLock = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
)

const IconEdit = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
  </svg>
)

const DECISION_CONFIG = {
  MATCH:            { label: 'Match',          color: 'var(--match)',     bg: 'var(--match-dim)',     icon: '✓' },
  NO_MATCH:         { label: 'No Match',        color: 'var(--no-match)',  bg: 'var(--no-match-dim)', icon: '✗' },
  UNCERTAIN:        { label: 'Uncertain',       color: 'var(--uncertain)', bg: 'var(--uncertain-dim)',icon: '?' },
  REJECTED_QUALITY: { label: 'Low Quality',     color: 'var(--rejected)',  bg: 'var(--rejected-dim)', icon: '⚠' },
  NO_FACE:          { label: 'No Face',         color: 'var(--rejected)',  bg: 'var(--rejected-dim)', icon: '○' },
}

const ACTION_CONFIG = {
  password_changed: { label: 'Password Changed', icon: <IconLock />, color: '#7c3aed', bg: 'rgba(124,58,237,0.1)' },
  username_changed: { label: 'Username Changed', icon: <IconEdit />,  color: '#0891b2', bg: 'rgba(8,145,178,0.1)' },
}

function fmt(ts) {
  if (!ts) return '—'
  // Ensure the string is treated as UTC (append Z if not already present)
  const utcStr = /Z$|[+-]\d{2}:\d{2}$/.test(ts) ? ts : ts + 'Z'
  const d = new Date(utcStr)
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
    timeZoneName: 'short',
  })
}

export default function AuditLogsPage() {
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const [filter,  setFilter]  = useState('all') // all | profile | verification

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [auditRes, historyRes] = await Promise.all([
          getMyAuditLog(),
          getUploadHistory(0, 100),
        ])

        const profileItems = (auditRes.logs || [])
          .filter(l => l.action !== 'verification')
          .map(l => ({
            type: 'profile',
            id: `profile-${l.id}`,
            action: l.action,
            detail: l.detail,
            timestamp: l.timestamp,
          }))

        const verifyItems = (historyRes.events || []).map(e => ({
          type: 'verification',
          id: `verify-${e.id}`,
          decision: e.decision,
          similarity: e.similarity_score,
          quality: e.quality_score,
          matched_identity: e.matched_identity,
          image_path: e.image_path,
          timestamp: e.timestamp,
        }))

        const combined = [...profileItems, ...verifyItems]
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

        setItems(combined)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = items.filter(i => {
    if (filter === 'profile')      return i.type === 'profile'
    if (filter === 'verification') return i.type === 'verification'
    return true
  })

  const counts = {
    all:          items.length,
    profile:      items.filter(i => i.type === 'profile').length,
    verification: items.filter(i => i.type === 'verification').length,
  }

  return (
    <div className="page">
      {/* Header */}
      <div style={s.header}>
        <div>
          <h1 className="page-title">Audit Logs</h1>
          <p className="page-subtitle">Your complete activity timeline — profile changes and verification attempts</p>
        </div>
        <button
          className="btn btn-ghost"
          onClick={() => window.location.reload()}
          disabled={loading}
        >
          ↺ Refresh
        </button>
      </div>

      {/* Stats */}
      {!loading && (
        <div style={s.statsRow}>
          {[
            { key: 'all',          label: 'Total Events',     icon: <IconList size={22} /> },
            { key: 'profile',      label: 'Profile Changes',  icon: <IconUser size={22} /> },
            { key: 'verification', label: 'Verifications',    icon: <IconSearch size={22} /> },
          ].map(st => (
            <div key={st.key} style={{
              ...s.stat,
              borderColor: filter === st.key ? 'var(--accent)' : 'var(--border)',
              background:  filter === st.key ? 'var(--accent-dim)' : 'var(--bg-surface)',
              cursor: 'pointer',
            }} onClick={() => setFilter(st.key)}>
              <span style={s.statIcon}>{st.icon}</span>
              <span style={{ ...s.statValue, color: filter === st.key ? 'var(--accent)' : 'var(--text-primary)' }}>
                {counts[st.key]}
              </span>
              <span style={s.statLabel}>{st.label}</span>
            </div>
          ))}
        </div>
      )}

      {error && <p className="error-msg" style={{ marginBottom: 20 }}>{error}</p>}

      {/* Timeline */}
      {loading ? (
        <div style={s.center}>
          <span className="spinner" />
          <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading activity…</span>
        </div>
      ) : filtered.length === 0 ? (
        <div style={s.empty}>
          <div style={s.emptyIcon}><IconList size={48} /></div>
          <p style={s.emptyTitle}>No activity yet</p>
          <p style={s.emptySubtitle}>
            {filter === 'profile'
              ? 'You haven\'t changed your profile yet.'
              : filter === 'verification'
              ? 'You haven\'t uploaded any photos yet. Try the Verify page!'
              : 'Start by verifying a photo or enrolling an identity.'}
          </p>
        </div>
      ) : (
        <div style={s.timeline}>
          {filtered.map((item, idx) => (
            <TimelineItem key={item.id} item={item} isLast={idx === filtered.length - 1} />
          ))}
        </div>
      )}
    </div>
  )
}

function TimelineItem({ item, isLast }) {
  if (item.type === 'profile') {
    const cfg = ACTION_CONFIG[item.action] || { label: item.action, icon: <IconEdit />, color: 'var(--accent)', bg: 'var(--accent-dim)' }
    let detailText = null
    if (item.detail) {
      try {
        const parsed = JSON.parse(item.detail)
        if (parsed.old && parsed.new) detailText = `"${parsed.old}" → "${parsed.new}"`
      } catch {}
    }

    return (
      <div style={s.row}>
        <div style={s.lineCol}>
          <div style={{ ...s.dot, background: cfg.color, color: '#fff' }}>
            {cfg.icon}
          </div>
          {!isLast && <div style={s.line} />}
        </div>
        <div style={{ ...s.card, borderLeft: `3px solid ${cfg.color}` }}>
          <div style={s.cardTop}>
            <span style={{ ...s.typeBadge, background: cfg.bg, color: cfg.color }}>
              {cfg.label}
            </span>
            <span style={s.ts}>{fmt(item.timestamp)}</span>
          </div>
          {detailText && <p style={s.detail}>{detailText}</p>}
        </div>
      </div>
    )
  }

  // Verification item
  const cfg = DECISION_CONFIG[item.decision] || { label: item.decision, color: 'var(--text-muted)', bg: 'var(--bg-elevated)', icon: '·' }

  return (
    <div style={s.row}>
      <div style={s.lineCol}>
        <div style={{ ...s.dot, background: cfg.color }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{cfg.icon}</span>
        </div>
        {!isLast && <div style={s.line} />}
      </div>
      <div style={{ ...s.card, borderLeft: `3px solid ${cfg.color}` }}>
        <div style={s.cardTop}>
          <div style={s.cardLeft}>
            <span style={{ ...s.typeBadge, background: 'var(--accent-dim)', color: 'var(--accent)' }}>
              🔍 Verification
            </span>
            <span style={{ ...s.typeBadge, background: cfg.bg, color: cfg.color }}>
              {cfg.label}
            </span>
          </div>
          <span style={s.ts}>{fmt(item.timestamp)}</span>
        </div>

        <div style={s.verifyMeta}>
          {item.matched_identity && (
            <span style={s.metaChip}>👤 {item.matched_identity}</span>
          )}
          {item.similarity != null && (
            <span style={s.metaChip}>
              Similarity: <strong>{(item.similarity * 100).toFixed(1)}%</strong>
            </span>
          )}
          {item.quality != null && (
            <span style={s.metaChip}>
              Quality: <strong>{(item.quality * 100).toFixed(0)}%</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

const s = {
  header: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 24,
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: 12, marginBottom: 28,
  },
  stat: {
    border: '1.5px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '14px 12px',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: 3, transition: 'all 0.2s',
  },
  statIcon:  { fontSize: 20, marginBottom: 2, color: 'var(--text-secondary)' },
  statValue: { fontSize: 24, fontWeight: 800 },
  statLabel: { fontSize: 11, color: 'var(--text-muted)', fontWeight: 500, textAlign: 'center' },
  center: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 12, padding: 64,
  },
  empty: {
    textAlign: 'center', padding: '64px 32px',
    background: 'var(--bg-surface)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
  },
  emptyIcon:     { fontSize: 48, marginBottom: 16 },
  emptyTitle:    { fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: 'var(--text-muted)', maxWidth: 360, margin: '0 auto' },

  timeline: { display: 'flex', flexDirection: 'column' },
  row: { display: 'flex', gap: 16, alignItems: 'flex-start' },
  lineCol: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', flexShrink: 0, paddingTop: 14,
  },
  dot: {
    width: 36, height: 36, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  line: {
    width: 2, flex: 1, minHeight: 24,
    background: 'var(--border)',
    margin: '4px 0',
  },
  card: {
    flex: 1, background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '14px 18px',
    marginBottom: 12,
    transition: 'box-shadow 0.2s',
  },
  cardTop: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', gap: 8, flexWrap: 'wrap',
  },
  cardLeft: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  typeBadge: {
    fontSize: 12, fontWeight: 600,
    padding: '3px 10px', borderRadius: 99,
  },
  ts: { fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 },
  detail: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, fontFamily: 'var(--font-mono)' },
  verifyMeta: { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 },
  metaChip: {
    fontSize: 12, color: 'var(--text-secondary)',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 99, padding: '2px 10px',
  },
}
