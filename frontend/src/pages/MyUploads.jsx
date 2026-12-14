/**
 * pages/MyUploads.jsx
 * Two-section page:
 *  1. My Gallery  — enrolled identities with expandable photo thumbnails
 *  2. My Verifications — past verification events with results
 */

import { useState, useEffect, useRef } from 'react'
import GalleryGrid from '../components/GalleryGrid'
import EnrollIdentityModal from '../components/EnrollIdentityModal'
import {
  getUploadHistory,
  getGalleryIdentities,
  deleteGalleryIdentity,
  addReferencePhotos,
  toImageUrl,
} from '../api/apiClient'

const PAGE_SIZE = 20

export default function MyUploads() {
  const [activeTab, setActiveTab] = useState('gallery')

  // ── Gallery tab state ──────────────────────────────────────────
  const [identities, setIdentities] = useState([])
  const [galleryLoading, setGalleryLoading] = useState(true)
  const [galleryError, setGalleryError] = useState(null)
  const [showEnrollModal, setShowEnrollModal] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [expandedId, setExpandedId] = useState(null)

  // ── Verifications tab state ────────────────────────────────────
  const [events, setEvents] = useState([])
  const [eventsLoading, setEventsLoading] = useState(false)
  const [eventsError, setEventsError] = useState(null)
  const [skip, setSkip] = useState(0)
  const [hasMore, setHasMore] = useState(true)

  // ── Fetch gallery identities ───────────────────────────────────
  const fetchGallery = async () => {
    setGalleryLoading(true)
    setGalleryError(null)
    try {
      const data = await getGalleryIdentities()
      setIdentities(data.identities || [])
    } catch (err) {
      setGalleryError(err.message)
    } finally {
      setGalleryLoading(false)
    }
  }

  // ── Fetch verification history ─────────────────────────────────
  const fetchHistory = async (currentSkip = 0, replace = true) => {
    setEventsLoading(true)
    setEventsError(null)
    try {
      const data = await getUploadHistory(currentSkip, PAGE_SIZE)
      const newEvents = data.events || []
      setEvents(replace ? newEvents : (prev) => [...prev, ...newEvents])
      setHasMore(newEvents.length === PAGE_SIZE)
    } catch (err) {
      setEventsError(err.message)
    } finally {
      setEventsLoading(false)
    }
  }

  useEffect(() => { fetchGallery() }, [])
  useEffect(() => {
    if (activeTab === 'verifications') fetchHistory(0)
  }, [activeTab])

  const loadMore = () => {
    const newSkip = skip + PAGE_SIZE
    setSkip(newSkip)
    fetchHistory(newSkip, false)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this identity from your gallery?')) return
    setDeletingId(id)
    try {
      await deleteGalleryIdentity(id)
      setIdentities((prev) => prev.filter((i) => i.id !== id))
      if (expandedId === id) setExpandedId(null)
    } catch (err) {
      alert('Failed to delete: ' + err.message)
    } finally {
      setDeletingId(null)
    }
  }

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  return (
    <div className="page">
      {/* ── Header ── */}
      <div style={styles.header}>
        <div>
          <h1 className="page-title">My Uploads</h1>
          <p className="page-subtitle">Manage your gallery identities and view past verifications.</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowEnrollModal(true)}
          style={{ padding: '10px 20px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
          Enroll Identity
        </button>
      </div>

      {/* ── Enroll Modal ── */}
      {showEnrollModal && (
        <EnrollIdentityModal
          onClose={() => setShowEnrollModal(false)}
          onSuccess={(res) => {
            setShowEnrollModal(false)
            if (res?.identity_id) setExpandedId(res.identity_id)
            fetchGallery()
          }}
        />
      )}

      {/* ── Tabs ── */}
      <div style={styles.tabs}>
        <button
          style={{ ...styles.tab, ...(activeTab === 'gallery' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('gallery')}
        >
          My Gallery
          {identities.length > 0 && (
            <span style={{ ...styles.tabBadge, ...(activeTab === 'gallery' ? styles.tabBadgeActive : {}) }}>
              {identities.length}
            </span>
          )}
        </button>
        <button
          style={{ ...styles.tab, ...(activeTab === 'verifications' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('verifications')}
        >
          Verifications
          {events.length > 0 && activeTab === 'verifications' && (
            <span style={{ ...styles.tabBadge, ...(activeTab === 'verifications' ? styles.tabBadgeActive : {}) }}>
              {events.length}{hasMore ? '+' : ''}
            </span>
          )}
        </button>
      </div>

      {/* ═══════════════════ MY GALLERY TAB ═══════════════════ */}
      {activeTab === 'gallery' && (
        <>
          {galleryError && <p className="error-msg" style={{ marginBottom: 20 }}>{galleryError}</p>}

          {galleryLoading ? (
            <div style={styles.loadingState}>
              <span className="spinner" />
              <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading gallery…</span>
            </div>
          ) : identities.length === 0 ? (
            <div className="empty-state">
              <div className="icon">◈</div>
              <p>No identities enrolled yet — click <strong>Enroll Identity</strong> to add someone to your gallery.</p>
            </div>
          ) : (
            <div style={styles.identityList}>
              {identities.map((identity) => (
                <IdentityCard
                  key={identity.id}
                  identity={identity}
                  isExpanded={expandedId === identity.id}
                  onToggle={() => toggleExpand(identity.id)}
                  onDelete={handleDelete}
                  onPhotosAdded={() => {
                    setExpandedId(identity.id)
                    fetchGallery()
                  }}
                  deleting={deletingId === identity.id}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* ═══════════════════ VERIFICATIONS TAB ═══════════════════ */}
      {activeTab === 'verifications' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button
              className="btn btn-ghost"
              onClick={() => { setSkip(0); fetchHistory(0) }}
              disabled={eventsLoading}
              style={{ fontSize: 13 }}
            >
              {eventsLoading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : '↺ Refresh'}
            </button>
          </div>

          {eventsError && <p className="error-msg" style={{ marginBottom: 20 }}>{eventsError}</p>}

          {/* Stats row */}
          {events.length > 0 && (
            <div style={styles.statsRow}>
              {[
                { label: 'Total',    value: events.length + (hasMore ? '+' : '') },
                { label: 'Matches',  value: events.filter((e) => e.decision === 'MATCH').length },
                { label: 'No Match', value: events.filter((e) => e.decision === 'NO_MATCH').length },
                { label: 'Pending',  value: events.filter((e) => e.decision === 'UNCERTAIN').length },
              ].map((s) => (
                <div key={s.label} style={styles.stat}>
                  <span style={styles.statValue} className="mono">{s.value}</span>
                  <span style={styles.statLabel}>{s.label}</span>
                </div>
              ))}
            </div>
          )}

          {eventsLoading && events.length === 0 ? (
            <div style={styles.loadingState}>
              <span className="spinner" />
              <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading verifications…</span>
            </div>
          ) : (
            <GalleryGrid events={events} />
          )}

          {hasMore && !eventsLoading && (
            <div style={styles.loadMoreRow}>
              <button className="btn btn-ghost" onClick={loadMore}>Load more</button>
            </div>
          )}
          {eventsLoading && events.length > 0 && (
            <div style={styles.loadMoreRow}><span className="spinner" /></div>
          )}
        </>
      )}
    </div>
  )
}

/* ── Identity Card Component ─────────────────────────────────── */
function IdentityCard({ identity, isExpanded, onToggle, onDelete, onPhotosAdded, deleting }) {
  const photos = identity.photos || []
  const photoCount = identity.photo_count ?? photos.length
  const coverPhoto = photos.find((p) => p.image_path) || null
  const coverUrl = coverPhoto ? toImageUrl(coverPhoto.image_path) : null
  const addInputRef = useRef(null)
  const [adding, setAdding] = useState(false)
  const [addStatus, setAddStatus] = useState(null)

  const handleAddFiles = async (e) => {
    const picked = Array.from(e.target.files || [])
    e.target.value = ''
    if (picked.length === 0) return

    setAdding(true)
    setAddStatus(null)
    try {
      const res = await addReferencePhotos(identity.id, picked)
      const skipped = (res.photos_submitted || picked.length) - (res.photos_enrolled || 0)
      setAddStatus({
        type: 'success',
        text: skipped > 0
          ? `Added ${res.photos_enrolled} of ${res.photos_submitted} photos (${skipped} skipped — no face / low quality).`
          : `Added ${res.photos_enrolled} photo${res.photos_enrolled !== 1 ? 's' : ''} to gallery.`,
      })
      if (onPhotosAdded) onPhotosAdded()
    } catch (err) {
      setAddStatus({ type: 'error', text: err.message || 'Failed to add photos.' })
    } finally {
      setAdding(false)
    }
  }

  return (
    <div style={ic.wrapper}>
      <input
        ref={addInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleAddFiles}
        style={{ display: 'none' }}
        disabled={adding}
      />

      {/* ── Card Header Row ── */}
      <div style={ic.header} onClick={onToggle} role="button" tabIndex={0}>
        {/* Avatar / Cover Thumbnail */}
        <div style={ic.avatar}>
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={identity.person_name}
              style={ic.avatarImg}
              onError={(e) => { e.target.style.display = 'none' }}
            />
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          )}
        </div>

        {/* Info */}
        <div style={ic.info}>
          <span style={ic.name}>{identity.person_name}</span>
          <span style={ic.meta}>
            {photoCount} photo{photoCount !== 1 ? 's' : ''} enrolled
            {identity.embedding_count > photoCount
              ? ` · ${identity.embedding_count} face embeddings`
              : ''}
          </span>
          <span style={ic.date}>
            Added {new Date(identity.created_at).toLocaleDateString('en-IN', {
              day: '2-digit', month: 'short', year: 'numeric'
            })}
          </span>
        </div>

        {/* Add Photos button */}
        <button
          style={ic.addBtn}
          onClick={(e) => { e.stopPropagation(); addInputRef.current?.click() }}
          disabled={adding}
          title="Add one or more photos to this identity"
        >
          {adding
            ? <span className="spinner" style={{ width: 12, height: 12 }} />
            : '+ Add Photos'}
        </button>

        {/* Expand chevron */}
        <svg
          width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round"
          style={{ marginRight: 8, transition: 'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', flexShrink: 0 }}
        >
          <polyline points="6 9 12 15 18 9"/>
        </svg>

        {/* Delete button */}
        <button
          style={ic.deleteBtn}
          onClick={(e) => { e.stopPropagation(); onDelete(identity.id) }}
          disabled={deleting}
          title="Remove identity"
        >
          {deleting
            ? <span className="spinner" style={{ width: 12, height: 12 }} />
            : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
          }
        </button>
      </div>

      {addStatus && (
        <div style={{
          ...ic.statusBanner,
          color: addStatus.type === 'error' ? 'var(--no-match)' : 'var(--match)',
          background: addStatus.type === 'error' ? 'var(--no-match-dim)' : 'var(--match-dim)',
        }}>
          {addStatus.text}
        </div>
      )}

      {/* ── Expandable Photos Grid ── */}
      {isExpanded && (
        <div style={ic.photosSection}>
          <div style={ic.photosSectionHeader}>
            <span style={ic.photosSectionTitle}>
              Enrolled Photos ({photos.length})
            </span>
            <span style={ic.photosSectionHint}>
              These are the reference photos used to identify this person.
            </span>
          </div>

          {photos.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13, padding: '12px 0' }}>
              No photos stored yet — click <strong>+ Add Photos</strong> to upload face photos for this identity.
            </p>
          ) : (
            <div style={ic.photoGrid}>
              {photos.map((photo, idx) => {
                const photoUrl = toImageUrl(photo.image_path)
                return (
                  <div key={photo.id || idx} style={ic.photoCard}>
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={`Photo ${idx + 1}`}
                        style={ic.photoImg}
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                    ) : null}
                    <div style={{ ...ic.photoFallback, display: photoUrl ? 'none' : 'flex' }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    </div>
                    <div style={ic.photoLabel}>Photo {idx + 1}</div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ── Styles ─────────────────────────────────────────────────── */
const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  tabs: {
    display: 'flex',
    gap: 4,
    borderBottom: '2px solid var(--border)',
    marginBottom: 28,
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
  },
  tab: {
    padding: '10px 20px',
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--text-muted)',
    background: 'none',
    border: 'none',
    borderBottom: '2px solid transparent',
    marginBottom: -2,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    transition: 'color 0.18s',
  },
  tabActive: {
    color: 'var(--accent)',
    borderBottomColor: 'var(--accent)',
  },
  tabBadge: {
    background: 'var(--border)',
    color: 'var(--text-muted)',
    borderRadius: 100,
    fontSize: 11,
    fontWeight: 700,
    padding: '1px 7px',
  },
  tabBadgeActive: {
    background: 'var(--accent-dim)',
    color: 'var(--accent)',
  },
  identityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))',
    gap: 12,
    marginBottom: 28,
  },
  stat: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '12px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    minWidth: 80,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: 700,
    color: 'var(--accent)',
  },
  statLabel: {
    fontSize: 12,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  loadingState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 64,
  },
  loadMoreRow: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: 24,
  },
}

const ic = {
  wrapper: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    transition: 'border-color 0.15s',
  },
  header: {
    padding: '14px 18px',
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    cursor: 'pointer',
    userSelect: 'none',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 'var(--radius-sm)',
    background: 'var(--accent-dim)',
    border: '1px solid var(--accent-glow)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  info: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    minWidth: 0,
  },
  name: {
    fontSize: 16,
    fontWeight: 700,
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  meta: {
    fontSize: 13,
    color: 'var(--accent)',
    fontWeight: 600,
  },
  date: {
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  deleteBtn: {
    padding: '8px 10px',
    background: 'transparent',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.18s',
    flexShrink: 0,
  },
  addBtn: {
    padding: '7px 12px',
    background: 'var(--accent-dim)',
    border: '1px solid var(--accent-glow)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--accent)',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  statusBanner: {
    padding: '8px 18px',
    fontSize: 12,
    fontWeight: 500,
    borderTop: '1px solid var(--border-subtle)',
  },

  /* Photos section (expanded) */
  photosSection: {
    borderTop: '1px solid var(--border)',
    padding: '18px 18px 20px',
    background: 'var(--bg-elevated)',
    animation: 'fadeInUp 0.2s ease both',
  },
  photosSectionHeader: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 12,
    marginBottom: 14,
  },
  photosSectionTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  photosSectionHint: {
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  photoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
    gap: 8,
  },
  photoCard: {
    borderRadius: 'var(--radius-sm)',
    overflow: 'hidden',
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
  },
  photoImg: {
    width: '100%',
    height: 110,
    objectFit: 'cover',
    display: 'block',
  },
  photoFallback: {
    width: '100%',
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg-elevated)',
  },
  photoLabel: {
    fontSize: 11,
    color: 'var(--text-muted)',
    textAlign: 'center',
    padding: '5px 4px',
    fontWeight: 500,
  },
}
