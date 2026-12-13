/**
 * components/UploadForm.jsx
 * Drag-and-drop + click-to-select image upload form.
 * Shows a live preview. Runs the verification pipeline on submit.
 */

import { useState, useRef, useCallback } from 'react'
import { uploadAndVerify } from '../api/apiClient'

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']

export default function UploadForm({ onResult }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)

  const handleFile = useCallback((f) => {
    if (!f) return
    if (!ACCEPTED.includes(f.type)) {
      setError('Only JPEG, PNG, and WEBP images are supported.')
      return
    }
    setError(null)
    setFile(f)
    setPreview(URL.createObjectURL(f))
    onResult(null) // clear previous result
  }, [onResult])

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files?.[0]
    if (f) handleFile(f)
  }

  const onInputChange = (e) => {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
  }

  const handleSubmit = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      const result = await uploadAndVerify(file, 1)
      onResult(result)
    } catch (err) {
      setError(err.message)
      onResult(null)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFile(null)
    setPreview(null)
    setError(null)
    onResult(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div style={styles.wrapper}>
      {/* Drop zone */}
      <div
        style={{
          ...styles.dropzone,
          borderColor: dragging ? 'var(--accent)' : file ? 'var(--border)' : 'var(--border)',
          background: dragging ? 'var(--accent-dim)' : 'var(--bg-elevated)',
        }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !file && inputRef.current?.click()}
      >
        {preview ? (
          <div style={styles.previewWrapper}>
            {/* Scan line overlay during loading */}
            <div style={styles.previewImageContainer}>
              {loading && <div className="scanline" />}
              <img src={preview} alt="preview" style={styles.previewImage} />
              {/* Corner brackets — biometric aesthetic */}
              <span style={{ ...styles.corner, top: 8, left: 8, borderWidth: '2px 0 0 2px' }} />
              <span style={{ ...styles.corner, top: 8, right: 8, borderWidth: '2px 2px 0 0' }} />
              <span style={{ ...styles.corner, bottom: 8, left: 8, borderWidth: '0 0 2px 2px' }} />
              <span style={{ ...styles.corner, bottom: 8, right: 8, borderWidth: '0 2px 2px 0' }} />
            </div>
            <div style={styles.fileName}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{file.name}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                {(file.size / 1024).toFixed(0)} KB
              </span>
            </div>
          </div>
        ) : (
          <div style={styles.placeholder}>
            <div style={styles.uploadIcon}>↑</div>
            <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              Drop an image here or click to browse
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              JPEG, PNG, or WEBP — one face per image for best results
            </p>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={onInputChange}
          style={{ display: 'none' }}
        />
      </div>

      {error && <p className="error-msg">{error}</p>}

      {/* Actions */}
      <div style={styles.actions}>
        {file && (
          <button className="btn btn-ghost" onClick={handleReset} disabled={loading}>
            Clear
          </button>
        )}
        <button
          className="btn btn-primary"
          onClick={handleSubmit}
          disabled={!file || loading}
          style={{ flex: 1 }}
        >
          {loading ? (
            <>
              <span className="spinner" style={{ width: 16, height: 16 }} />
              Analyzing face…
            </>
          ) : (
            'Run Verification'
          )}
        </button>
      </div>

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
          <div className="progress-bar-container">
            <div className="progress-bar-fill"></div>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
            Analyzing face metrics & searching gallery...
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
    gap: 16,
  },
  dropzone: {
    border: '1.5px dashed',
    borderRadius: 'var(--radius-lg)',
    padding: 24,
    cursor: 'pointer',
    transition: 'all 0.2s',
    minHeight: 220,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 10,
    textAlign: 'center',
    userSelect: 'none',
  },
  uploadIcon: {
    width: 48,
    height: 48,
    background: 'var(--accent-dim)',
    color: 'var(--accent)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 22,
    fontWeight: 700,
    border: '1px solid var(--accent-glow)',
  },
  previewWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  previewImageContainer: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 'var(--radius-md)',
    maxWidth: 280,
    width: '100%',
  },
  previewImage: {
    width: '100%',
    height: 'auto',
    maxHeight: 260,
    objectFit: 'cover',
    borderRadius: 'var(--radius-md)',
    display: 'block',
  },
  corner: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderStyle: 'solid',
    borderColor: 'var(--accent)',
  },
  fileName: {
    display: 'flex',
    gap: 12,
    alignItems: 'center',
  },
  actions: {
    display: 'flex',
    gap: 10,
  },
}
