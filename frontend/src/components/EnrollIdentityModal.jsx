import { useState, useRef, useEffect } from 'react'
import { enrollIdentity } from '../api/apiClient'

export default function EnrollIdentityModal({ onClose, onSuccess }) {
  const [name, setName] = useState('')
  const [items, setItems] = useState([]) // [{ id, file, preview }]
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)
  const itemsRef = useRef([])

  useEffect(() => {
    itemsRef.current = items
  }, [items])

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.preview))
    }
  }, [])

  const handleFileChange = (e) => {
    const picked = Array.from(e.target.files || [])
    if (picked.length === 0) return

    setItems((prev) => {
      const existingKeys = new Set(prev.map((i) => `${i.file.name}-${i.file.size}-${i.file.lastModified}`))
      const next = [...prev]
      for (const file of picked) {
        const key = `${file.name}-${file.size}-${file.lastModified}`
        if (existingKeys.has(key)) continue
        existingKeys.add(key)
        next.push({ id: key, file, preview: URL.createObjectURL(file) })
      }
      return next
    })
    setError(null)
    e.target.value = ''
  }

  const removeFile = (id) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id)
      if (target) URL.revokeObjectURL(target.preview)
      return prev.filter((i) => i.id !== id)
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Please enter a name.')
      return
    }
    if (items.length === 0) {
      setError('Please select at least one image.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await enrollIdentity(name.trim(), items.map((i) => i.file))
      if (!res || res.photos_enrolled === 0) {
        setError('No faces could be enrolled from the selected photos. Please use clear front-facing images.')
        return
      }
      if (onSuccess) onSuccess(res)
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to enroll identity.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.overlay} onClick={() => !loading && onClose()}>
      <div style={s.modal} onClick={e => e.stopPropagation()} className="auth-card">
        <h2 style={s.title}>Enroll Identity</h2>
        <p style={s.subtitle}>Upload one or multiple clear face photos to add this person to your private gallery.</p>

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.field}>
            <label style={s.label}>Person Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. John Doe"
              style={s.input}
              className="auth-input"
              disabled={loading}
              required
            />
          </div>

          <div style={s.field}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={s.label}>Reference Images</label>
              {items.length > 0 && (
                <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                  {items.length} photo{items.length !== 1 ? 's' : ''} ready
                </span>
              )}
            </div>
            <div
              style={s.uploadBox}
              onClick={() => !loading && fileInputRef.current?.click()}
            >
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                ref={fileInputRef}
                disabled={loading}
              />
              <span style={s.uploadText}>
                {items.length > 0
                  ? '+ Click to add more photos'
                  : 'Click to select one or multiple photos'}
              </span>
            </div>

            {items.length > 0 && (
              <div style={s.previewGrid}>
                {items.map((item) => (
                  <div key={item.id} style={s.previewCard}>
                    <img src={item.preview} alt={item.file.name} style={s.previewImg} />
                    <button
                      type="button"
                      onClick={() => removeFile(item.id)}
                      style={s.removeBtn}
                      disabled={loading}
                      title="Remove photo"
                    >
                      ✕
                    </button>
                    <span style={s.previewName} title={item.file.name}>{item.file.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <div style={s.error}>{error}</div>}

          <div style={s.footer}>
            <button type="button" onClick={onClose} style={s.btnCancel} disabled={loading}>
              Cancel
            </button>
            <button type="submit" style={s.btnSubmit} disabled={loading}>
              {loading
                ? 'Enrolling...'
                : `Enroll Identity${items.length > 0 ? ` (${items.length})` : ''}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const s = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 32,
    width: '100%',
    maxWidth: 480,
    boxShadow: 'var(--shadow-lg)',
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: 'var(--text-secondary)',
    marginBottom: 24,
    lineHeight: 1.5,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--text-secondary)',
  },
  input: {
    padding: '12px 14px',
    fontSize: 14,
    border: '1.5px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    outline: 'none',
    color: 'var(--text-primary)',
    background: 'var(--bg-surface)',
    transition: 'border-color 0.2s',
  },
  uploadBox: {
    border: '2px dashed var(--border)',
    borderRadius: 'var(--radius-sm)',
    padding: 20,
    textAlign: 'center',
    cursor: 'pointer',
    background: 'var(--bg-elevated)',
    transition: 'border-color 0.2s',
  },
  uploadText: {
    fontSize: 14,
    color: 'var(--text-muted)',
    fontWeight: 500,
  },
  previewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))',
    gap: 8,
    maxHeight: 190,
    overflowY: 'auto',
    paddingTop: 4,
  },
  previewCard: {
    position: 'relative',
    borderRadius: 'var(--radius-sm)',
    overflow: 'hidden',
    border: '1px solid var(--border)',
    background: 'var(--bg-elevated)',
    display: 'flex',
    flexDirection: 'column',
  },
  previewImg: {
    width: '100%',
    height: 64,
    objectFit: 'cover',
    display: 'block',
  },
  previewName: {
    fontSize: 10,
    color: 'var(--text-muted)',
    padding: '3px 4px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  removeBtn: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 18,
    height: 18,
    borderRadius: '50%',
    border: 'none',
    background: 'rgba(0,0,0,0.65)',
    color: '#fff',
    fontSize: 10,
    lineHeight: 1,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    background: 'var(--no-match-dim)',
    color: 'var(--no-match)',
    padding: '10px 14px',
    borderRadius: 'var(--radius-sm)',
    fontSize: 13,
    fontWeight: 500,
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  btnCancel: {
    padding: '10px 16px',
    fontSize: 14,
    fontWeight: 600,
    background: 'transparent',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
  },
  btnSubmit: {
    padding: '10px 16px',
    fontSize: 14,
    fontWeight: 600,
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(59,110,248,0.3)',
  },
}
