/**
 * components/ReviewerQueue.jsx
 * Shows all UNCERTAIN match events awaiting human review.
 * Reviewer can CONFIRM or REJECT each match with optional comment.
 */

import { useState } from 'react'
import { submitReviewDecision } from '../api/apiClient'

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short',
    hour: '2-digit', minute: '2-digit',
  })
}

function QueueItem({ event, onDecided }) {
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [done, setDone] = useState(false)

  const decide = async (decision) => {
    setSubmitting(true)
    setError(null)
    try {
      await submitReviewDecision(event.id, decision, comment)
      setDone(true)
      onDecided(event.id, decision)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div style={{ ...styles.item, opacity: 0.5 }}>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          ✓ Decision submitted for event #{event.id}
        </span>
      </div>
    )
  }

  return (
    <div style={styles.item}>
      <div style={styles.topRow}>
        <div style={styles.meta}>
          <span className="badge badge-uncertain">Pending Review</span>
          <span style={styles.eventId} className="mono">#{event.id}</span>
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          {formatDate(event.timestamp)}
        </span>
      </div>

      <div style={styles.scores}>
        <Metric label="Similarity"
          value={event.similarity_score != null ? `${(event.similarity_score * 100).toFixed(1)}%` : '—'} />
        <Metric label="Quality"
          value={event.quality_score != null ? `${(event.quality_score * 100).toFixed(0)}%` : '—'} />
        <Metric label="Threshold"
          value={event.threshold_used != null ? `${(event.threshold_used * 100).toFixed(0)}%` : '—'} />
        <Metric label="Identity"
          value={event.matched_identity || '—'} />
      </div>

      <div style={styles.commentRow}>
        <input
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional reviewer note…"
          style={{ flex: 1, fontSize: 13 }}
        />
      </div>

      {error && <p className="error-msg">{error}</p>}

      <div style={styles.actions}>
        <button
          className="btn btn-danger"
          onClick={() => decide('REJECT')}
          disabled={submitting}
        >
          {submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : '✕ Reject Match'}
        </button>
        <button
          className="btn btn-success"
          onClick={() => decide('CONFIRM')}
          disabled={submitting}
        >
          {submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : '✓ Confirm Match'}
        </button>
      </div>
    </div>
  )
}

function Metric({ label, value }) {
  return (
    <div style={styles.metric}>
      <span style={styles.metricLabel}>{label}</span>
      <span style={styles.metricValue} className="mono">{value}</span>
    </div>
  )
}

export default function ReviewerQueue({ events = [], onDecided }) {
  if (events.length === 0) {
    return (
      <div className="empty-state">
        <div className="icon">✓</div>
        <p>No matches pending review — all borderline results have been resolved.</p>
      </div>
    )
  }

  return (
    <div style={styles.list}>
      {events.map((event) => (
        <QueueItem key={event.id} event={event} onDecided={onDecided} />
      ))}
    </div>
  )
}

const styles = {
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  item: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  eventId: {
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  scores: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 8,
  },
  metric: {
    background: 'var(--bg-elevated)',
    borderRadius: 'var(--radius-sm)',
    padding: '8px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  metricLabel: {
    fontSize: 10,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  metricValue: {
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  commentRow: {
    display: 'flex',
    gap: 8,
  },
  actions: {
    display: 'flex',
    gap: 10,
  },
}
