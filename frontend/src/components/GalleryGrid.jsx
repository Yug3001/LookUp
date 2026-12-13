/**
 * components/GalleryGrid.jsx
 * Responsive grid of past uploads for the MyUploads page.
 * Each card shows thumbnail, timestamp, decision badge, and similarity score.
 */

import { useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

const DECISION_META = {
  MATCH:            { label: 'Match',            class: 'match'            },
  NO_MATCH:         { label: 'No Match',         class: 'no_match'         },
  UNCERTAIN:        { label: 'Pending Review',   class: 'uncertain'        },
  REJECTED_QUALITY: { label: 'Quality Rejected', class: 'rejected_quality' },
  NO_FACE:          { label: 'No Face',          class: 'no_face'          },
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function ExpandedDetail({ event, onClose }) {
  const meta = DECISION_META[event.decision] || DECISION_META['NO_FACE']

  return (
    <div style={overlay.backdrop} onClick={onClose}>
      <div style={overlay.modal} onClick={(e) => e.stopPropagation()}>
        <div style={overlay.header}>
          <span className={`badge badge-${meta.class}`}>{meta.label}</span>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: '4px 12px' }}>
            ✕ Close
          </button>
        </div>
        {event.image_path && (
          <img
            src={`${API_BASE}/${event.image_path}`}
            alt="uploaded face"
            style={overlay.image}
            onError={(e) => { e.target.style.display = 'none' }}
          />
        )}
        <div style={overlay.rows}>
          <Row label="Event ID"   value={`#${event.id}`} mono />
          <Row label="Decision"   value={meta.label} />
          <Row label="Identity"   value={event.matched_identity || '—'} />
          <Row label="Similarity" value={event.similarity_score != null ? `${(event.similarity_score * 100).toFixed(1)}%` : '—'} mono />
          <Row label="Quality"    value={event.quality_score != null ? `${(event.quality_score * 100).toFixed(0)}%` : '—'} mono />
          <Row label="Gallery"    value={event.gallery_label || event.gallery_id || 'default'} mono />
          <Row label="Timestamp"  value={formatDate(event.timestamp)} />
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)' }}>
      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontSize: 13, fontFamily: mono ? 'var(--font-mono)' : undefined, color: 'var(--text-primary)' }}>{value}</span>
    </div>
  )
}

export default function GalleryGrid({ events = [] }) {
  const [expanded, setExpanded] = useState(null)

  if (events.length === 0) {
    return (
      <div className="empty-state">
        <div className="icon">◈</div>
        <p>No uploads yet — run a verification from the Home page to see results here.</p>
      </div>
    )
  }

  return (
    <>
      <div style={grid.wrapper}>
        {events.map((event) => {
          const meta = DECISION_META[event.decision] || DECISION_META['NO_FACE']
          return (
            <div
              key={event.id}
              style={grid.card}
              onClick={() => setExpanded(event)}
            >
              {/* Thumbnail */}
              <div style={grid.thumb}>
                {event.image_path ? (
                  <img
                    src={`${API_BASE}/${event.image_path}`}
                    alt=""
                    style={grid.thumbImg}
                    onError={(e) => { e.target.style.display = 'none' }}
                  />
                ) : (
                  <div style={grid.thumbFallback}>◈</div>
                )}
                <span className={`badge badge-${meta.class}`} style={grid.thumbBadge}>
                  {meta.label}
                </span>
              </div>

              {/* Info */}
              <div style={grid.info}>
                <span style={grid.identity}>
                  {event.matched_identity || (event.decision === 'MATCH' ? 'Unknown' : '—')}
                </span>
                {event.similarity_score != null && (
                  <span style={grid.score} className="mono">
                    {(event.similarity_score * 100).toFixed(1)}%
                  </span>
                )}
                <span style={grid.date}>{formatDate(event.timestamp)}</span>
              </div>
            </div>
          )
        })}
      </div>

      {expanded && <ExpandedDetail event={expanded} onClose={() => setExpanded(null)} />}
    </>
  )
}

const grid = {
  wrapper: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: 16,
  },
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'border-color 0.15s, transform 0.15s',
    ':hover': { borderColor: 'var(--accent)' },
  },
  thumb: {
    position: 'relative',
    height: 140,
    background: 'var(--bg-elevated)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  thumbFallback: {
    fontSize: 32,
    color: 'var(--text-muted)',
  },
  thumbBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    fontSize: 10,
  },
  info: {
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  identity: {
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--text-primary)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  score: {
    fontSize: 12,
    color: 'var(--accent)',
  },
  date: {
    fontSize: 11,
    color: 'var(--text-muted)',
  },
}

const overlay = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.7)',
    zIndex: 200,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modal: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 24,
    width: '100%',
    maxWidth: 420,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    maxHeight: 240,
    objectFit: 'cover',
    borderRadius: 'var(--radius-md)',
  },
  rows: {
    display: 'flex',
    flexDirection: 'column',
  },
}
