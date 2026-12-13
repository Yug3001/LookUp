/**
 * components/EnrollForm.jsx
 * Form to enroll a new identity into the gallery/watchlist.
 * Supports uploading multiple reference photos per person.
 */

import { useState, useRef } from 'react'
import { enrollIdentity } from '../api/apiClient'

export default function EnrollForm({ onEnrolled }) {
  const [name, setName] = useState('')
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const inputRef = useRef(null)

  const handleFilePick = (e) => {
    const picked = Array.from(e.target.files || [])
    setFiles((prev) => [...prev, ...picked])
    setResult(null)
  }

  const removeFile = (idx) => setFiles((f) => f.filter((_, i) => i !== idx))

  const handleSubmit = async () => {
    if (!name.trim() || files.length === 0) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await enrollIdentity(name.trim(), files)
      setResult(res)
      setName('')
      setFiles([])
      if (onEnrolled) onEnrolled(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.wrapper}>
      <h3 style={styles.title}>Enroll New Identity</h3>
      <p style={styles.sub}>
        Add a person to the searchable gallery. Upload multiple reference photos for better matching accuracy.
      </p>

      <div style={styles.field}>
        <label style={styles.label}>Person name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Yug Patel"
          style={{ width: '100%', fontSize: 14, padding: '10px 12px' }}
        />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Reference photos</label>
        <button
          className="btn btn-ghost"
          onClick={() => inputRef.current?.click()}
          style={{ width: '100%' }}
        >
          + Add photos
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFilePick}
          style={{ display: 'none' }}
        />
      </div>

      {files.length > 0 && (
        <div style={styles.fileList}>
          {files.map((f, i) => (
            <div key={i} style={styles.fileRow}>
              <span style={styles.fileName}>{f.name}</span>
              <span style={styles.fileSize}>{(f.size / 1024).toFixed(0)} KB</span>
              <button
                onClick={() => removeFile(i)}
                style={styles.removeBtn}
                title="Remove"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <p className="error-msg">{error}</p>}

      {result && (
        <div style={styles.successBox}>
          <p style={{ color: 'var(--match)', fontWeight: 600, fontSize: 14 }}>
            ✓ Enrolled {result.person_name}
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            {result.photos_enrolled} of {result.photos_submitted} photos added to gallery (ID #{result.identity_id})
          </p>
          {result.results?.map((r, i) => (
            <p key={i} style={{ fontSize: 12, color: r.success ? 'var(--match)' : 'var(--no-match)' }}>
              {r.filename}: {r.success ? 'enrolled' : r.error || 'failed'}
            </p>
          ))}
        </div>
      )}

      <button
        className="btn btn-primary"
        onClick={handleSubmit}
        disabled={!name.trim() || files.length === 0 || loading}
        style={{ width: '100%' }}
      >
        {loading ? (
          <><span className="spinner" style={{ width: 16, height: 16 }} /> Enrolling…</>
        ) : (
          `Enroll ${files.length > 0 ? `(${files.length} photo${files.length > 1 ? 's' : ''})` : ''}`
        )}
      </button>

      {loading && (
        <div style={{ marginTop: 12 }}>
          <div className="progress-bar-container">
            <div className="progress-bar-fill"></div>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
            Extracting features from {files.length} photo(s)...
          </p>
        </div>
      )}
    </div>
  )
}

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: 700,
    color: 'var(--text-primary)',
  },
  sub: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
  },
  fileList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  fileRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '6px 10px',
    background: 'var(--bg-elevated)',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-subtle)',
  },
  fileName: {
    flex: 1,
    fontSize: 12,
    color: 'var(--text-secondary)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  fileSize: {
    fontSize: 11,
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
  },
  removeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    fontSize: 12,
    padding: '0 2px',
  },
  successBox: {
    background: 'var(--match-dim)',
    border: '1px solid rgba(34,197,94,0.2)',
    borderRadius: 'var(--radius-sm)',
    padding: '12px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
}
