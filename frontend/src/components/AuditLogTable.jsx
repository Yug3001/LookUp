/**
 * components/AuditLogTable.jsx
 * Admin-facing table of all match events with decision filter.
 */

import { useState } from 'react'

const DECISIONS = ['ALL', 'MATCH', 'NO_MATCH', 'UNCERTAIN', 'REJECTED_QUALITY', 'NO_FACE']

const DECISION_META = {
  MATCH:            { label: 'Match',           class: 'match'           },
  NO_MATCH:         { label: 'No Match',        class: 'no_match'        },
  UNCERTAIN:        { label: 'Pending',         class: 'uncertain'       },
  REJECTED_QUALITY: { label: 'Quality Fail',    class: 'rejected_quality'},
  NO_FACE:          { label: 'No Face',         class: 'no_face'         },
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default function AuditLogTable({ events = [] }) {
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  const filtered = events.filter((e) => {
    const matchesDecision = filter === 'ALL' || e.decision === filter
    const matchesSearch = !search ||
      e.matched_identity?.toLowerCase().includes(search.toLowerCase()) ||
      String(e.id).includes(search) ||
      String(e.user_id).includes(search)
    return matchesDecision && matchesSearch
  })

  return (
    <div style={styles.wrapper}>
      {/* Filters */}
      <div style={styles.toolbar}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by identity, event ID, or user…"
          style={{ ...styles.searchInput }}
        />
        <div style={styles.filterRow}>
          {DECISIONS.map((d) => (
            <button
              key={d}
              onClick={() => setFilter(d)}
              style={{
                ...styles.filterBtn,
                background: filter === d ? 'var(--accent-dim)' : 'transparent',
                color: filter === d ? 'var(--accent)' : 'var(--text-muted)',
                border: `1px solid ${filter === d ? 'var(--accent-glow)' : 'var(--border)'}`,
              }}
            >
              {d === 'ALL' ? 'All' : (DECISION_META[d]?.label || d)}
            </button>
          ))}
        </div>
      </div>

      {/* Count */}
      <p style={styles.count}>
        Showing <strong>{filtered.length}</strong> of {events.length} events
      </p>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="icon">⊘</div>
          <p>No events match the current filter.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                {['ID', 'User', 'Decision', 'Identity', 'Similarity', 'Quality', 'Timestamp'].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((event) => {
                const meta = DECISION_META[event.decision] || DECISION_META['NO_FACE']
                return (
                  <tr key={event.id} style={styles.tr}>
                    <td style={styles.td} className="mono">#{event.id}</td>
                    <td style={styles.td} className="mono">{event.user_id ?? '—'}</td>
                    <td style={styles.td}>
                      <span className={`badge badge-${meta.class}`}>{meta.label}</span>
                    </td>
                    <td style={styles.td}>{event.matched_identity || '—'}</td>
                    <td style={{ ...styles.td, fontFamily: 'var(--font-mono)' }}>
                      {event.similarity_score != null
                        ? `${(event.similarity_score * 100).toFixed(1)}%`
                        : '—'}
                    </td>
                    <td style={{ ...styles.td, fontFamily: 'var(--font-mono)' }}>
                      {event.quality_score != null
                        ? `${(event.quality_score * 100).toFixed(0)}%`
                        : '—'}
                    </td>
                    <td style={{ ...styles.td, color: 'var(--text-muted)', fontSize: 12 }}>
                      {formatDate(event.timestamp)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  toolbar: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  searchInput: {
    width: '100%',
    padding: '10px 14px',
    fontSize: 14,
    borderRadius: 'var(--radius-sm)',
  },
  filterRow: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
  },
  filterBtn: {
    padding: '4px 12px',
    borderRadius: 'var(--radius-sm)',
    fontSize: 12,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  count: {
    fontSize: 13,
    color: 'var(--text-muted)',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 13,
  },
  th: {
    padding: '10px 14px',
    textAlign: 'left',
    fontSize: 11,
    fontWeight: 600,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    borderBottom: '1px solid var(--border)',
    whiteSpace: 'nowrap',
  },
  tr: {
    borderBottom: '1px solid var(--border-subtle)',
  },
  td: {
    padding: '11px 14px',
    color: 'var(--text-primary)',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
  },
}
