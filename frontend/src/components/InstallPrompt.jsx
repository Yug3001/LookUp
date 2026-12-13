/**
 * components/InstallPrompt.jsx
 * Smart PWA install banner — appears automatically on mobile when
 * the browser fires the beforeinstallprompt event.
 * Dismissed state is persisted in localStorage.
 */

import { useState, useEffect } from 'react'

export default function InstallPrompt() {
  const [prompt, setPrompt] = useState(null)
  const [show, setShow]     = useState(false)

  useEffect(() => {
    // Don't show if user already dismissed
    if (localStorage.getItem('pwa-install-dismissed')) return

    // Don't show if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) return

    const handler = (e) => {
      e.preventDefault()
      setPrompt(e)
      setShow(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!prompt) return
    prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') setShow(false)
    setPrompt(null)
  }

  const handleDismiss = () => {
    setShow(false)
    localStorage.setItem('pwa-install-dismissed', '1')
  }

  if (!show) return null

  return (
    <div style={s.banner} role="dialog" aria-label="Install LookUp App">
      {/* Icon */}
      <div style={s.icon}>
        <svg width="28" height="28" viewBox="0 0 512 512" fill="none">
          <circle cx="256" cy="256" r="256" fill="#0d1117"/>
          <circle cx="256" cy="210" r="68" fill="none" stroke="#58a6ff" strokeWidth="20"/>
          <path d="M140 390 Q180 310 256 310 Q332 310 372 390" stroke="#58a6ff" strokeWidth="20" strokeLinecap="round" fill="none"/>
          <path d="M100 140 L100 100 L140 100" stroke="#3b6ef8" strokeWidth="20" strokeLinecap="round" fill="none"/>
          <path d="M412 140 L412 100 L372 100" stroke="#3b6ef8" strokeWidth="20" strokeLinecap="round" fill="none"/>
          <path d="M100 372 L100 412 L140 412" stroke="#3b6ef8" strokeWidth="20" strokeLinecap="round" fill="none"/>
          <path d="M412 372 L412 412 L372 412" stroke="#3b6ef8" strokeWidth="20" strokeLinecap="round" fill="none"/>
        </svg>
      </div>

      {/* Text */}
      <div style={s.text}>
        <span style={s.title}>Install LookUp</span>
        <span style={s.sub}>Add to Home Screen for instant access</span>
      </div>

      {/* Actions */}
      <div style={s.actions}>
        <button onClick={handleInstall} style={s.installBtn}>Install</button>
        <button onClick={handleDismiss} style={s.dismissBtn} aria-label="Dismiss">✕</button>
      </div>
    </div>
  )
}

const s = {
  banner: {
    position: 'fixed', bottom: 'calc(16px + env(safe-area-inset-bottom))',
    left: 16, right: 16, zIndex: 400,
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '14px 16px',
    background: 'var(--bg-surface)',
    border: '1.5px solid var(--accent-glow)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: '0 8px 32px rgba(59,110,248,0.2), var(--shadow-lg)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    animation: 'fadeInUp 0.4s ease both',
    maxWidth: 480, margin: '0 auto',
  },
  icon: {
    width: 48, height: 48, borderRadius: 12,
    background: 'var(--accent-dim)', border: '1px solid var(--accent-glow)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, overflow: 'hidden',
  },
  text: {
    flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0,
  },
  title: {
    fontSize: 14, fontWeight: 700, color: 'var(--text-primary)',
  },
  sub: {
    fontSize: 12, color: 'var(--text-muted)',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  actions: {
    display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0,
  },
  installBtn: {
    padding: '8px 16px', borderRadius: 8,
    background: 'var(--accent)', color: '#fff',
    fontSize: 13, fontWeight: 700, cursor: 'pointer',
    border: 'none', boxShadow: '0 2px 8px rgba(59,110,248,0.35)',
    transition: 'transform 0.15s, box-shadow 0.15s',
    minHeight: 36,
  },
  dismissBtn: {
    width: 32, height: 32, borderRadius: 8,
    background: 'var(--bg-elevated)', border: '1px solid var(--border)',
    color: 'var(--text-muted)', fontSize: 13, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
}
