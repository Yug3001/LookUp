/**
 * pages/Home.jsx
 * Main face verification page.
 * Responsive: single-column on mobile, two-column on desktop.
 */

import { useState, useEffect } from 'react'
import UploadForm from '../components/UploadForm'
import ResultCard from '../components/ResultCard'

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= breakpoint)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= breakpoint)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [breakpoint])
  return isMobile
}

export default function Home() {
  const [result, setResult] = useState(null)
  const isMobile = useIsMobile()

  return (
    <div className="page">
      <h1 className="page-title">Face Verification</h1>
      <p className="page-subtitle">
        Upload a probe image — the pipeline runs detection, quality assessment,
        embedding, and gallery search automatically.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
        gap: isMobile ? 20 : 32,
        alignItems: 'start',
      }}>
        {/* Upload panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 24 }}>
            <h2 style={styles.panelTitle}>Upload Image</h2>
            <UploadForm onResult={setResult} />
          </div>
        </div>

        {/* Result panel */}
        <div style={isMobile ? {} : { position: 'sticky', top: 72 }}>
          {result ? (
            <ResultCard result={result} />
          ) : (
            <div style={styles.resultPlaceholder}>
              <div style={styles.scanFrame}>
                <span style={{ ...styles.corner, top: 0, left: 0, borderWidth: '2px 0 0 2px' }} />
                <span style={{ ...styles.corner, top: 0, right: 0, borderWidth: '2px 2px 0 0' }} />
                <span style={{ ...styles.corner, bottom: 0, left: 0, borderWidth: '0 0 2px 2px' }} />
                <span style={{ ...styles.corner, bottom: 0, right: 0, borderWidth: '0 2px 2px 0' }} />
                <span style={styles.scanIcon}>◈</span>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center' }}>
                  Results will appear here after verification
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  panelTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: 16,
  },
  resultPlaceholder: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    minHeight: 260,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    padding: 48,
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderStyle: 'solid',
    borderColor: 'var(--border)',
  },
  scanIcon: {
    fontSize: 40,
    color: 'var(--text-muted)',
  },
}

