/**
 * pages/AdminDashboard.jsx
 * Admin interface with 3 tabs:
 *   1. Reviewer Queue  — UNCERTAIN matches needing human decision
 *   2. Audit Log       — all match events, filterable
 *   3. Gallery         — enroll/view/delete identities + FAISS stats
 *
 * TODO: Gate behind admin role check once auth is added.
 */

import { useState, useCallback } from 'react'
import ReviewerQueue from '../components/ReviewerQueue'
import AuditLogTable from '../components/AuditLogTable'
import EnrollForm from '../components/EnrollForm'
import { useFetch } from '../hooks/useFetch'
import {
  getReviewQueue,
  getAuditLog,
  getGalleryIdentities,
  getGalleryStats,
  deleteGalleryIdentity,
} from '../api/apiClient'

const TABS = [
  { id: 'review', label: 'Reviewer Queue' },
  { id: 'audit',  label: 'Audit Log'      },
  { id: 'gallery',label: 'Gallery'         },
]

export default function AdminDashboard() {
  const [tab, setTab] = useState('review')

  return (
    <div className="page">
      <div style={styles.headerRow}>
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Review borderline matches, browse the audit log, and manage the enrolled gallery.
          </p>
        </div>
        {/* TODO: Show logged-in admin badge here */}
        <span style={styles.adminBadge} className="mono">admin view</span>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              ...styles.tab,
              color: tab === t.id ? 'var(--accent)' : 'var(--text-secondary)',
              borderBottom: tab === t.id
                ? '2px solid var(--accent)'
                : '2px solid transparent',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 24 }}>
        {tab === 'review'  && <ReviewTab />}
        {tab === 'audit'   && <AuditTab />}
        {tab === 'gallery' && <GalleryTab />}
      </div>
    </div>
  )
}

// ─── Review Tab ───────────────────────────────────────────────────────────────
function ReviewTab() {
  const { data, loading, error, refetch } = useFetch(getReviewQueue)
  const [events, setEvents] = useState(null)

  // Merge fetched data once loaded
  const queueEvents = events ?? data?.events ?? []

  const handleDecided = useCallback((eventId) => {
    setEvents((prev) =>
      (prev ?? data?.events ?? []).filter((e) => e.id !== eventId)
    )
  }, [data])

  if (loading) return <LoadingState />
  if (error) return <p className="error-msg">{error}</p>

  return (
    <div>
      <div style={styles.sectionHeader}>
        <h2 style={styles.sectionTitle}>
          Pending Review
          {queueEvents.length > 0 && (
            <span style={styles.countChip}>{queueEvents.length}</span>
          )}
        </h2>
        <button className="btn btn-ghost" onClick={refetch} style={{ fontSize: 13 }}>
          ↺ Refresh
        </button>
      </div>
      <ReviewerQueue events={queueEvents} onDecided={handleDecided} />
    </div>
  )
}

// ─── Audit Tab ────────────────────────────────────────────────────────────────
function AuditTab() {
  const { data, loading, error, refetch } = useFetch(getAuditLog)

  if (loading) return <LoadingState />
  if (error) return <p className="error-msg">{error}</p>

  return (
    <div>
      <div style={styles.sectionHeader}>
        <h2 style={styles.sectionTitle}>All Match Events</h2>
        <button className="btn btn-ghost" onClick={refetch} style={{ fontSize: 13 }}>
          ↺ Refresh
        </button>
      </div>
      <AuditLogTable events={data?.events ?? []} />
    </div>
  )
}

// ─── Gallery Tab ──────────────────────────────────────────────────────────────
function GalleryTab() {
  const { data: identities, loading, error, refetch } = useFetch(getGalleryIdentities)
  const { data: stats } = useFetch(getGalleryStats)
  const [deleting, setDeleting] = useState(null)
  const [deleteError, setDeleteError] = useState(null)

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this identity from the gallery? The FAISS index will need rebuilding for a full cleanup.')) return
    setDeleting(id)
    setDeleteError(null)
    try {
      await deleteGalleryIdentity(id)
      refetch()
    } catch (err) {
      setDeleteError(err.message)
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div style={styles.galleryLayout}>
      {/* Left: Enroll form */}
      <div>
        <div className="card">
          <EnrollForm onEnrolled={refetch} />
        </div>

        {/* FAISS stats */}
        {stats && (
          <div style={styles.statsCard}>
            <span style={styles.statsTitle}>FAISS Index</span>
            <div style={styles.statsGrid}>
              <Stat label="Vectors"   value={stats.total_vectors} />
              <Stat label="Dimension" value={stats.embedding_dim} />
              <Stat label="Type"      value={stats.index_type} mono />
            </div>
          </div>
        )}
      </div>

      {/* Right: Identity list */}
      <div>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>
            Enrolled Identities
            {identities?.identities?.length > 0 && (
              <span style={styles.countChip}>{identities.identities.length}</span>
            )}
          </h2>
          <button className="btn btn-ghost" onClick={refetch} style={{ fontSize: 13 }}>
            ↺ Refresh
          </button>
        </div>

        {deleteError && <p className="error-msg" style={{ marginBottom: 12 }}>{deleteError}</p>}

        {loading ? (
          <LoadingState />
        ) : error ? (
          <p className="error-msg">{error}</p>
        ) : identities?.identities?.length === 0 ? (
          <div className="empty-state">
            <div className="icon">◈</div>
            <p>No identities enrolled yet — use the form to add people to the gallery.</p>
          </div>
        ) : (
          <div style={styles.identityList}>
            {(identities?.identities ?? []).map((identity) => (
              <div key={identity.id} style={styles.identityRow}>
                <div>
                  <span style={styles.identityName}>{identity.person_name}</span>
                  <span style={styles.identityMeta} className="mono">
                    ID #{identity.id} · {identity.embedding_count} photo{identity.embedding_count !== 1 ? 's' : ''} · {identity.gallery_id}
                  </span>
                </div>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(identity.id)}
                  disabled={deleting === identity.id}
                  style={{ padding: '5px 12px', fontSize: 12 }}
                >
                  {deleting === identity.id
                    ? <span className="spinner" style={{ width: 12, height: 12 }} />
                    : 'Remove'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
        {label}
      </span>
      <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', fontFamily: mono ? 'var(--font-mono)' : undefined }}>
        {value}
      </span>
    </div>
  )
}

function LoadingState() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
      <span className="spinner" />
    </div>
  )
}

const styles = {
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  adminBadge: {
    fontSize: 11,
    color: 'var(--uncertain)',
    background: 'var(--uncertain-dim)',
    border: '1px solid rgba(245,158,11,0.2)',
    padding: '3px 10px',
    borderRadius: 'var(--radius-sm)',
  },
  tabs: {
    display: 'flex',
    gap: 0,
    borderBottom: '1px solid var(--border)',
    marginTop: 8,
  },
  tab: {
    padding: '10px 20px',
    fontSize: 14,
    fontWeight: 500,
    background: 'none',
    cursor: 'pointer',
    transition: 'color 0.15s',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  countChip: {
    fontSize: 11,
    background: 'var(--accent-dim)',
    color: 'var(--accent)',
    border: '1px solid var(--accent-glow)',
    borderRadius: 100,
    padding: '1px 8px',
    fontWeight: 600,
  },
  galleryLayout: {
    display: 'grid',
    gridTemplateColumns: '340px 1fr',
    gap: 32,
    alignItems: 'start',
  },
  statsCard: {
    marginTop: 16,
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '14px 18px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  statsTitle: {
    fontSize: 11,
    fontWeight: 600,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  statsGrid: {
    display: 'flex',
    gap: 24,
  },
  identityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  identityRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
  },
  identityName: {
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--text-primary)',
    display: 'block',
  },
  identityMeta: {
    fontSize: 11,
    color: 'var(--text-muted)',
    display: 'block',
    marginTop: 2,
  },
}
