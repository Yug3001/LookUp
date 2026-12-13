/**
 * components/Navbar.jsx
 * Responsive top navigation with hamburger mobile drawer,
 * auth state, and light/dark theme toggle.
 * Fully PWA-aware — works in standalone mode with safe-area insets.
 */

import { useState, useEffect, useRef } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import ProfileModal from './ProfileModal'

const navItems = [
  { to: '/app',        label: 'Verify',    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"></path><path d="M17 3h2a2 2 0 0 1 2 2v2"></path><path d="M21 17v2a2 2 0 0 1-2 2h-2"></path><path d="M7 21H5a2 2 0 0 1-2-2v-2"></path><circle cx="12" cy="12" r="3"></circle></svg> },
  { to: '/my-uploads', label: 'My Uploads', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg> },
  { to: '/audit-logs', label: 'Audit Logs', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg> },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen,    setMenuOpen]    = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const drawerRef = useRef(null)

  // Close drawer on route change
  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  // Close drawer on outside click
  useEffect(() => {
    if (!menuOpen) return
    const handler = (e) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('touchstart', handler)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('touchstart', handler)
    }
  }, [menuOpen])

  // Prevent body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/', { replace: true })
  }

  return (
    <>
      <nav style={styles.nav}>
        <div style={styles.inner}>

          {/* Logo */}
          <NavLink to="/" style={styles.logo} onClick={() => setMenuOpen(false)}>
            <div style={styles.logoIconWrap}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
                  fill="rgba(59,110,248,0.12)" stroke="var(--accent)" strokeWidth="1.5"/>
                <circle cx="12" cy="10" r="3.5" stroke="var(--accent)" strokeWidth="1.5"/>
                <path d="M5.5 20.5C6.8 17.5 9.2 15.5 12 15.5s5.2 2 6.5 5"
                  stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M4 4h3M4 4v3" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M20 4h-3M20 4v3" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M4 20h3M4 20v-3" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M20 20h-3M20 20v-3" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <span style={styles.logoText}>LookUp</span>
          </NavLink>

          {/* Desktop Nav links */}
          <div style={styles.links} className="hide-mobile">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/app'}
                style={({ isActive }) => ({
                  ...styles.link,
                  color:       isActive ? 'var(--accent)'      : 'var(--text-secondary)',
                  background:  isActive ? 'var(--accent-dim)'  : 'transparent',
                  borderColor: isActive ? 'var(--accent-glow)' : 'transparent',
                })}
              >
                {item.icon} {item.label}
              </NavLink>
            ))}
          </div>

          {/* Right side */}
          <div style={styles.right}>

            {/* Theme toggle — always visible */}
            <button
              onClick={toggle}
              style={styles.themeBtn}
              title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              <span style={styles.themeTrack}>
                <span style={{
                  ...styles.thumb,
                  transform: dark ? 'translateX(22px)' : 'translateX(0px)',
                  background: dark ? '#58a6ff' : '#f59e0b',
                }} />
              </span>
              <span style={styles.themeEmoji}>{dark ? '🌙' : '☀️'}</span>
            </button>

            {/* Desktop user area */}
            <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {user ? (
                <>
                  <button
                    onClick={() => setProfileOpen(true)}
                    style={styles.userBadge}
                    title="View Profile"
                  >
                    <div style={styles.avatar}>{user.username?.[0]?.toUpperCase() || '?'}</div>
                    <span style={styles.username}>{user.username}</span>
                  </button>
                  <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
                </>
              ) : (
                <NavLink to="/login" style={styles.loginLink}>Sign In</NavLink>
              )}
            </div>

            {/* Hamburger — mobile only */}
            <button
              className="show-mobile"
              onClick={() => setMenuOpen(v => !v)}
              style={styles.hamburger}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              <HamburgerIcon open={menuOpen} />
            </button>
          </div>

        </div>
      </nav>

      {/* Mobile drawer overlay */}
      {menuOpen && (
        <div style={styles.overlay} onClick={() => setMenuOpen(false)} aria-hidden="true" />
      )}

      {/* Mobile drawer */}
      <div
        ref={drawerRef}
        style={{
          ...styles.drawer,
          transform: menuOpen ? 'translateX(0)' : 'translateX(100%)',
        }}
        aria-hidden={!menuOpen}
      >
        {/* Drawer header */}
        <div style={styles.drawerHeader}>
          <div style={styles.drawerUserInfo}>
            {user ? (
              <>
                <div style={{ ...styles.avatar, width: 44, height: 44, fontSize: 18 }}>
                  {user.username?.[0]?.toUpperCase() || '?'}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {user.username}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Signed in</div>
                </div>
              </>
            ) : (
              <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Not signed in
              </span>
            )}
          </div>
          <button onClick={() => setMenuOpen(false)} style={styles.drawerClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Divider */}
        <div style={styles.drawerDivider} />

        {/* Nav links */}
        <nav style={styles.drawerNav}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/app'}
              style={({ isActive }) => ({
                ...styles.drawerLink,
                color:      isActive ? 'var(--accent)'     : 'var(--text-primary)',
                background: isActive ? 'var(--accent-dim)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
              })}
            >
              <span style={styles.drawerLinkIcon}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div style={styles.drawerDivider} />

        {/* Drawer footer */}
        <div style={styles.drawerFooter}>
          {user ? (
            <button onClick={handleLogout} style={styles.drawerLogoutBtn} className="btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign Out
            </button>
          ) : (
            <NavLink to="/login" style={{ ...styles.loginLink, display: 'flex', justifyContent: 'center', padding: '12px 20px' }}
              className="btn"
            >
              Sign In
            </NavLink>
          )}
        </div>
      </div>

      {/* Profile slide-in panel */}
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  )
}

function HamburgerIcon({ open }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {open ? (
        <>
          <line x1="17" y1="5" x2="5" y2="17" style={{ transition: 'all 0.2s' }} />
          <line x1="5" y1="5" x2="17" y2="17" style={{ transition: 'all 0.2s' }} />
        </>
      ) : (
        <>
          <line x1="3" y1="6"  x2="19" y2="6"  style={{ transition: 'all 0.2s' }} />
          <line x1="3" y1="11" x2="19" y2="11" style={{ transition: 'all 0.2s' }} />
          <line x1="3" y1="16" x2="19" y2="16" style={{ transition: 'all 0.2s' }} />
        </>
      )}
    </svg>
  )
}

const styles = {
  nav: {
    position: 'sticky', top: 0, zIndex: 200,
    background: 'rgba(var(--bg-surface-rgb, 255,255,255), 0.88)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderBottom: '1px solid var(--border)',
    boxShadow: 'var(--shadow-sm)',
    transition: 'background 0.25s, border-color 0.25s',
  },
  inner: {
    maxWidth: 1200, margin: '0 auto',
    padding: '0 20px', height: 60,
    display: 'flex', alignItems: 'center', gap: 16,
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: 10,
    fontFamily: 'var(--font-brand)', fontWeight: 800,
    fontSize: 19, color: 'var(--text-primary)',
    textDecoration: 'none', letterSpacing: '-0.02em',
    transition: 'opacity 0.15s', flexShrink: 0,
    marginRight: 32,
  },
  logoIconWrap: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 36, height: 36,
    background: 'var(--accent-dim)', borderRadius: '10px',
    border: '1px solid var(--accent-glow)',
    boxShadow: '0 2px 8px rgba(59,110,248,0.15)',
  },
  logoText: {
    background: 'linear-gradient(135deg, var(--accent) 0%, #7c3aed 100%)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  links: { display: 'flex', gap: 12, flex: 1 },
  link: {
    padding: '6px 14px', borderRadius: 'var(--radius-sm)',
    fontSize: 14, fontWeight: 500, transition: 'all 0.18s',
    textDecoration: 'none', border: '1px solid transparent',
    display: 'flex', alignItems: 'center', gap: 6,
  },
  right: {
    marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0,
  },
  themeBtn: {
    display: 'flex', alignItems: 'center', gap: 6,
    background: 'var(--bg-elevated)',
    border: '1.5px solid var(--border)',
    borderRadius: 20, padding: '4px 10px 4px 6px',
    cursor: 'pointer', transition: 'all 0.2s',
    minHeight: 36,
  },
  themeTrack: {
    display: 'inline-flex', alignItems: 'center',
    width: 40, height: 20,
    background: 'var(--border)',
    borderRadius: 10, padding: 2, position: 'relative',
  },
  thumb: {
    width: 16, height: 16, borderRadius: '50%',
    transition: 'transform 0.25s ease, background 0.25s ease',
    boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
  },
  themeEmoji: { fontSize: 14, lineHeight: 1 },
  userBadge: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '4px 10px 4px 4px',
    border: '1.5px solid var(--border)', borderRadius: 24,
    background: 'var(--bg-elevated)', cursor: 'pointer',
    transition: 'all 0.18s',
  },
  avatar: {
    width: 32, height: 32, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    color: '#fff', fontSize: 13, fontWeight: 700,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(99,102,241,0.35)', flexShrink: 0,
  },
  username: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' },
  logoutBtn: {
    padding: '6px 14px', fontSize: 13, fontWeight: 600,
    border: '1.5px solid var(--border)', borderRadius: 8,
    background: 'transparent', color: 'var(--text-secondary)',
    cursor: 'pointer', transition: 'all 0.18s',
  },
  loginLink: {
    padding: '7px 16px', fontSize: 13, fontWeight: 700,
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    color: '#fff', textDecoration: 'none', borderRadius: 8,
    boxShadow: '0 2px 12px rgba(99,102,241,0.3)',
  },

  /* ── Hamburger ── */
  hamburger: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 44, height: 44, borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-elevated)', border: '1.5px solid var(--border)',
    color: 'var(--text-primary)', cursor: 'pointer',
    transition: 'background 0.15s, border-color 0.15s',
    flexShrink: 0,
  },

  /* ── Overlay ── */
  overlay: {
    position: 'fixed', inset: 0, zIndex: 290,
    background: 'rgba(0,0,0,0.45)',
    backdropFilter: 'blur(2px)',
    animation: 'fadeIn 0.2s ease',
  },

  /* ── Drawer ── */
  drawer: {
    position: 'fixed', top: 0, right: 0, bottom: 0,
    zIndex: 300, width: 280,
    background: 'var(--bg-surface)',
    borderLeft: '1px solid var(--border)',
    boxShadow: '-8px 0 32px rgba(0,0,0,0.2)',
    display: 'flex', flexDirection: 'column',
    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    paddingBottom: 'env(safe-area-inset-bottom)',
  },
  drawerHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '16px 20px',
    paddingTop: 'calc(16px + env(safe-area-inset-top))',
  },
  drawerUserInfo: {
    display: 'flex', alignItems: 'center', gap: 12,
  },
  drawerClose: {
    width: 36, height: 36,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--bg-elevated)', border: '1px solid var(--border)',
    borderRadius: 8, cursor: 'pointer', color: 'var(--text-secondary)',
  },
  drawerDivider: {
    height: 1, background: 'var(--border)', margin: '0 20px',
  },
  drawerNav: {
    display: 'flex', flexDirection: 'column', gap: 4,
    padding: '12px 12px',
    flex: 1,
  },
  drawerLink: {
    display: 'flex', alignItems: 'center', gap: 14,
    padding: '14px 16px', borderRadius: 'var(--radius-sm)',
    fontSize: 15, fontWeight: 600, textDecoration: 'none',
    transition: 'all 0.15s',
    minHeight: 50,
  },
  drawerLinkIcon: { fontSize: 18, flexShrink: 0 },
  drawerFooter: {
    padding: '16px 20px',
    paddingBottom: 'calc(16px + env(safe-area-inset-bottom))',
  },
  drawerLogoutBtn: {
    width: '100%', justifyContent: 'center', gap: 8,
    padding: '12px', borderRadius: 'var(--radius-sm)',
    background: 'var(--no-match-dim)', color: 'var(--no-match)',
    border: '1px solid rgba(220,38,38,0.2)',
    fontSize: 14, fontWeight: 600, cursor: 'pointer',
  },
}
