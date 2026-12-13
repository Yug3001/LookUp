import { useState, useRef } from 'react'
import { enrollIdentity } from '../api/apiClient'

export default function EnrollIdentityModal({ onClose, onSuccess }) {
  const [name, setName] = useState('')
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles(Array.from(e.target.files))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Please enter a name.')
      return
    }
    if (files.length === 0) {
      setError('Please select at least one image.')
      return
    }
    
    setLoading(true)
    setError(null)
    
    try {
      await enrollIdentity(name, files)
      if (onSuccess) onSuccess()
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to enroll identity.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()} className="auth-card">
        <h2 style={s.title}>Enroll Identity</h2>
        <p style={s.subtitle}>Upload images with a name to add them to your private gallery for verification.</p>
        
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
            <label style={s.label}>Reference Images</label>
            <div 
              style={s.uploadBox} 
              onClick={() => fileInputRef.current?.click()}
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
                {files.length > 0 
                  ? `${files.length} file(s) selected` 
                  : 'Click to select images'}
              </span>
            </div>
          </div>

          {error && <div style={s.error}>{error}</div>}

          <div style={s.footer}>
            <button type="button" onClick={onClose} style={s.btnCancel} disabled={loading}>
              Cancel
            </button>
            <button type="submit" style={s.btnSubmit} disabled={loading}>
              {loading ? 'Enrolling...' : 'Enroll Identity'}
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
    padding: 32,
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
