/**
 * pages/LandingPage.jsx
 * Beautiful face-recognition themed landing page for LookUp.
 * Opens first; user navigates to the app via "Get Started" CTA.
 */

import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

/* ─── Premium SVG Icons ──────────────────────────────────────────────────── */
const IconDetection = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/>
  </svg>
)
const IconAlignment = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>
  </svg>
)
const IconQuality = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>
  </svg>
)
const IconEmbeddings = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3"/><path d="M15 1v3"/><path d="M9 20v3"/><path d="M15 20v3"/><path d="M20 9h3"/><path d="M20 14h3"/><path d="M1 9h3"/><path d="M1 14h3"/>
  </svg>
)
const IconSearch = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
)
const IconAudit = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/>
  </svg>
)

/* ─── Animated Face-Scan SVG ─────────────────────────────────────────────── */
function FaceScanGraphic() {
  const [scanY, setScanY] = useState(0)
  const animRef = useRef(null)
  const startRef = useRef(null)

  // Geometric wireframe nodes for a high-tech face mesh
  const nodes = [
    {x: 50, y: 15}, {x: 30, y: 25}, {x: 70, y: 25},
    {x: 20, y: 45}, {x: 80, y: 45}, {x: 35, y: 45}, {x: 65, y: 45},
    {x: 50, y: 45}, {x: 50, y: 55}, {x: 30, y: 60}, {x: 70, y: 60},
    {x: 40, y: 70}, {x: 60, y: 70}, {x: 35, y: 75}, {x: 65, y: 75},
    {x: 50, y: 85}
  ]

  // Edges connecting the nodes
  const edges = [
    [0, 1], [0, 2], [1, 3], [2, 4], [3, 9], [4, 10], [9, 13], [10, 14], [13, 15], [14, 15], // Outline
    [1, 5], [3, 5], [2, 6], [4, 6], // Eyes to outline
    [5, 7], [6, 7], [5, 8], [6, 8], [7, 8], // Eyes to nose bridge
    [8, 9], [8, 10], // Nose to cheeks
    [11, 12], [8, 11], [8, 12], [9, 11], [10, 12], // Mouth area
    [11, 13], [12, 14], [11, 15], [12, 15] // Jaw connections
  ]

  useEffect(() => {
    // Animate scan line
    const animate = (ts) => {
      if (!startRef.current) startRef.current = ts
      const elapsed = (ts - startRef.current) % 3000
      setScanY((elapsed / 3000) * 100)
      animRef.current = requestAnimationFrame(animate)
    }
    animRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animRef.current)
  }, [])

  return (
    <div style={graphic.container}>
      {/* Outer decorative rings */}
      <div style={graphic.ring3} />
      <div style={graphic.ring2} />
      <div style={graphic.ring1} />

      {/* Face frame */}
      <div style={graphic.faceFrame}>
        <svg viewBox="0 0 100 100" style={graphic.svg}>
          {/* Corner brackets */}
          <path d="M10 18 L10 10 L18 10" stroke="var(--accent)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
          <path d="M82 10 L90 10 L90 18" stroke="var(--accent)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
          <path d="M10 82 L10 90 L18 90" stroke="var(--accent)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
          <path d="M90 82 L90 90 L82 90" stroke="var(--accent)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>

          {/* Wireframe Edges */}
          {edges.map(([startIdx, endIdx], i) => (
            <line
              key={i}
              x1={nodes[startIdx].x} y1={nodes[startIdx].y}
              x2={nodes[endIdx].x} y2={nodes[endIdx].y}
              stroke="rgba(59,110,248,0.2)"
              strokeWidth="0.8"
            />
          ))}

          {/* Nodes (Glowing when scanned) */}
          {nodes.map((n, i) => {
            const isScanned = scanY > n.y
            return (
              <circle
                key={i}
                cx={n.x} cy={n.y}
                r={isScanned ? "1.8" : "1.2"}
                fill="var(--accent)"
                opacity={isScanned ? "0.9" : "0.3"}
                style={{
                  transition: 'opacity 0.2s, r 0.2s',
                  boxShadow: isScanned ? '0 0 8px var(--accent)' : 'none'
                }}
              />
            )
          })}

          {/* Scan line */}
          <line
            x1="12" y1={scanY} x2="88" y2={scanY}
            stroke="url(#scanGrad)" strokeWidth="1.5" opacity="0.85"
          />

          <defs>
            <linearGradient id="scanGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="transparent"/>
              <stop offset="30%" stopColor="var(--accent)" stopOpacity="0.9"/>
              <stop offset="50%" stopColor="var(--accent)"/>
              <stop offset="70%" stopColor="var(--accent)" stopOpacity="0.9"/>
              <stop offset="100%" stopColor="transparent"/>
            </linearGradient>
          </defs>
        </svg>

      </div>


    </div>
  )
}

/* ─── Counter animation hook ─────────────────────────────────────────────── */
function useCounter(end, duration = 1800, start = 0) {
  const [count, setCount] = useState(start)
  const ref = useRef(null)

  useEffect(() => {
    let startTime = null
    const step = (ts) => {
      if (!startTime) startTime = ts
      const progress = Math.min((ts - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // ease-out cubic
      setCount(Math.floor(eased * (end - start) + start))
      if (progress < 1) ref.current = requestAnimationFrame(step)
    }
    ref.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(ref.current)
  }, [end, duration, start])

  return count
}

function StatCounter({ value, suffix, label }) {
  const count = useCounter(value, 1600)
  return (
    <div style={stat.wrap}>
      <div style={stat.value}>
        {count.toLocaleString()}{suffix}
      </div>
      <div style={stat.label}>{label}</div>
    </div>
  )
}

/* ─── Feature Card ───────────────────────────────────────────────────────── */
function FeatureCard({ icon, title, desc, delay }) {
  const [visible, setVisible] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{
        ...feat.card,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      <div style={feat.iconWrap}>{icon}</div>
      <h3 style={feat.title}>{title}</h3>
      <p style={feat.desc}>{desc}</p>
    </div>
  )
}

/* ─── Step ───────────────────────────────────────────────────────────────── */
function PipelineStep({ num, label, desc, active }) {
  return (
    <div style={{ ...step.wrap, ...(active ? step.wrapActive : {}) }}>
      <div style={{ ...step.num, ...(active ? step.numActive : {}) }}>
        {num}
      </div>
      <div style={step.body}>
        <span style={{ ...step.label, ...(active ? step.labelActive : {}) }}>{label}</span>
        <span style={step.desc}>{desc}</span>
      </div>
      {active && <div style={step.activeDot} />}
    </div>
  )
}

/* ─── Main Landing Page ──────────────────────────────────────────────────── */
export default function LandingPage() {
  const navigate = useNavigate()
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((s) => (s + 1) % 6)
    }, 1200)
    return () => clearInterval(interval)
  }, [])

  const features = [
    {
      icon: <IconDetection size={28} color="var(--accent)" />,
      title: 'Sub-Second Detection',
      desc: 'Proprietary neural network locates faces with 99.2% accuracy even at angles up to 35° off-axis.',
    },
    {
      icon: <IconAlignment size={28} color="var(--accent)" />,
      title: '5-Point Alignment',
      desc: 'Precision geometric crop using advanced landmark mesh ensures normalized face crops every time.',
    },
    {
      icon: <IconQuality size={28} color="var(--accent)" />,
      title: '7-Metric Quality Gate',
      desc: 'Blur, brightness, contrast, pose, resolution, occlusion, and noise scored before any search.',
    },
    {
      icon: <IconEmbeddings size={28} color="var(--accent)" />,
      title: 'High-Dimensional Embeddings',
      desc: 'State-of-the-art 512-dimensional face vectors trained on millions of faces for extreme accuracy.',
    },
    {
      icon: <IconSearch size={28} color="var(--accent)" />,
      title: 'Vector Gallery Search',
      desc: 'Lightning-fast cosine similarity search over millions of enrolled identities in milliseconds.',
    },
    {
      icon: <IconAudit size={28} color="var(--accent)" />,
      title: 'Full Audit Trail',
      desc: 'Every verification event is logged immutably. Reviewers can inspect borderline matches in real-time.',
    },
  ]

  const pipelineSteps = [
    { num: '01', label: 'Detect',  desc: 'Sub-second face localization' },
    { num: '02', label: 'Align',   desc: '5-pt landmark crop' },
    { num: '03', label: 'Quality', desc: '7 image quality metrics' },
    { num: '04', label: 'Embed',   desc: '512-D feature vector' },
    { num: '05', label: 'Search',  desc: 'Vector cosine similarity' },
    { num: '06', label: 'Decide',  desc: 'Match / No Match / Review' },
  ]

  return (
    <div style={land.root}>
      {/* ── Navbar ── */}
      <header style={land.header}>
        <div style={land.headerInner}>
          <div style={land.logoWrap}>
            <div style={land.logoIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="rgba(59,110,248,0.12)" stroke="var(--text-on-accent)" strokeWidth="1.5"/>
                <circle cx="12" cy="10" r="3.5" stroke="var(--text-on-accent)" strokeWidth="1.5"/>
                <path d="M5.5 20.5C6.8 17.5 9.2 15.5 12 15.5s5.2 2 6.5 5" stroke="var(--text-on-accent)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M4 4h3M4 4v3M20 4h-3M20 4v3M4 20h3M4 20v-3M20 20h-3M20 20v-3" stroke="var(--text-on-accent)" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <span style={land.logoText}>LookUp</span>
          </div>
          <nav style={land.nav}>
            <a href="#features" style={land.navLink}>Features</a>
            <a href="#pipeline" style={land.navLink}>Pipeline</a>
            <a href="#stats" style={land.navLink}>About</a>
          </nav>
          <button style={land.navBtn} onClick={() => navigate('/app')}>
            Open App →
          </button>
        </div>
      </header>

      {/* ── Hero Section ── */}
      <section style={land.hero}>
        {/* Background decoration */}
        <div style={land.heroBg} aria-hidden="true">
          <div style={land.blob1} />
          <div style={land.blob2} />
          <div style={land.gridOverlay} />
        </div>

        <div style={land.heroInner}>
          {/* Left: Copy */}
          <div style={land.heroLeft}>


            <h1 style={land.heroH1}>
              See Faces.<br/>
              Know Identities.<br/>
              <span style={land.heroH1Accent}>Zero Guesswork.</span>
            </h1>

            <div style={land.heroCTAs}>
              <button style={land.ctaPrimary} onClick={() => navigate('/app')}>
                <span>Get Started</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
              <a href="#pipeline" style={land.ctaSecondary}>
                See how it works
              </a>
            </div>


          </div>

          {/* Right: Animated graphic */}
          <div style={land.heroRight}>
            <FaceScanGraphic />
          </div>
        </div>


      </section>

      {/* ── Stats ── */}
      <section id="stats" style={land.statsSection}>
        <div style={land.statsInner}>
          <StatCounter value={99}  suffix=".2%" label="Detection Accuracy" />
          <div style={land.statsDivider} />
          <StatCounter value={512} suffix="D"   label="Embedding Dimensions" />
          <div style={land.statsDivider} />
          <StatCounter value={7}   suffix=""     label="Quality Metrics" />
          <div style={land.statsDivider} />
          <StatCounter value={10}  suffix="ms"   label="Avg Search Time" />
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" style={land.section}>
        <div style={land.sectionInner}>
          <div style={land.sectionHead}>
            <span style={land.sectionTag}>Capabilities</span>
            <h2 style={land.sectionH2}>Built for Precision & Speed</h2>
            <p style={land.sectionSub}>
              Every component of the LookUp pipeline is engineered for accuracy,
              transparency, and real-world reliability.
            </p>
          </div>
          <div style={land.featGrid}>
            {features.map((f, i) => (
              <FeatureCard key={i} {...f} delay={i * 80} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Pipeline ── */}
      <section id="pipeline" style={land.pipelineSection}>
        <div style={land.sectionInner}>
          <div style={land.sectionHead}>
            <span style={land.sectionTag}>How It Works</span>
            <h2 style={land.sectionH2}>6-Stage Recognition Pipeline</h2>
            <p style={land.sectionSub}>
              From raw image to definitive match decision — every step is automated,
              logged, and quality-gated.
            </p>
          </div>

          <div style={land.pipelineLayout}>
            {/* Steps */}
            <div style={land.pipelineSteps}>
              {pipelineSteps.map((s, i) => (
                <PipelineStep
                  key={i}
                  {...s}
                  active={activeStep === i}
                />
              ))}
            </div>

            {/* Visual */}
            <div style={land.pipelineVisual}>
              <div style={land.pipelineCard}>
                <div style={land.pipelineIconWrapper}>
                  <div style={land.pipelineIcon}>
                    {[
                      <IconDetection size={42} color="#fff" />,
                      <IconAlignment size={42} color="#fff" />,
                      <IconQuality size={42} color="#fff" />,
                      <IconEmbeddings size={42} color="#fff" />,
                      <IconSearch size={42} color="#fff" />,
                      <IconAudit size={42} color="#fff" />
                    ][activeStep]}
                  </div>
                </div>
                <h3 style={land.pipelineCardTitle}>
                  {pipelineSteps[activeStep].label}
                </h3>
                <p style={land.pipelineCardDesc}>
                  {[
                    'Our deep neural network scans the image for facial regions with bounding boxes and confidence scores.',
                    'Five facial landmarks (eyes, nose, mouth corners) are detected and used to geometrically crop and normalize the face.',
                    'Seven quality metrics including blur, brightness, contrast, pose angle, resolution, occlusion, and noise are computed.',
                    'The cropped face is passed through the embedding model to generate a unique 512-dimensional feature vector.',
                    'The embedding is compared against the high-speed gallery index using cosine similarity, returning top-K candidates.',
                    'The best similarity score is compared against thresholds to produce MATCH, NO_MATCH, UNCERTAIN, or REJECTED.',
                  ][activeStep]}
                </p>

                {/* Step progress dots */}
                <div style={land.stepDots}>
                  {pipelineSteps.map((_, i) => (
                    <div
                      key={i}
                      style={{
                        ...land.stepDot,
                        background: activeStep === i ? 'var(--accent)' : 'var(--border)',
                        transform: activeStep === i ? 'scale(1.4)' : 'scale(1)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section style={land.ctaBanner}>
        <div style={land.ctaBannerInner}>
          <div style={land.ctaBannerLeft}>
            <h2 style={land.ctaBannerH2}>Ready to verify a face?</h2>
            <p style={land.ctaBannerSub}>
              Drop in an image and get a match decision in under a second.
            </p>
          </div>
          <button style={land.ctaBannerBtn} onClick={() => navigate('/app')}>
            Launch LookUp
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={land.footer}>
        <div style={land.footerInner}>
          <span style={land.footerLogo}>LookUp</span>
          <span style={land.footerCopy}>
            Face Recognition System
          </span>
        </div>
      </footer>
    </div>
  )
}

/* ─── Styles ─────────────────────────────────────────────────────────────── */
const graphic = {
  container: {
    position: 'relative',
    width: 420,
    height: 420,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring1: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: '50%',
    border: '1.5px solid rgba(59,110,248,0.18)',
    animation: 'rotate-ring 12s linear infinite',
  },
  ring2: {
    position: 'absolute',
    width: 390,
    height: 390,
    borderRadius: '50%',
    border: '1px solid rgba(59,110,248,0.10)',
    animation: 'rotate-ring 20s linear infinite reverse',
  },
  ring3: {
    position: 'absolute',
    width: 290,
    height: 290,
    borderRadius: '50%',
    border: '1px dashed rgba(59,110,248,0.15)',
    animation: 'rotate-ring 8s linear infinite',
  },
  faceFrame: {
    position: 'relative',
    width: 220,
    height: 220,
    background: 'linear-gradient(145deg, rgba(255,255,255,0.9), rgba(240,244,255,0.8))',
    borderRadius: '24px',
    border: '1.5px solid rgba(59,110,248,0.25)',
    boxShadow: '0 8px 40px rgba(59,110,248,0.15), 0 2px 8px rgba(15,23,42,0.08)',
    backdropFilter: 'blur(12px)',
    overflow: 'hidden',
    animation: 'float 4s ease-in-out infinite',
  },
  svg: {
    width: '100%',
    height: '100%',
  },
  hudLabel: {
    position: 'absolute',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    background: 'rgba(255,255,255,0.9)',
    border: '1px solid var(--border)',
    borderRadius: '20px',
    padding: '4px 10px',
    boxShadow: '0 2px 8px rgba(15,23,42,0.08)',
    whiteSpace: 'nowrap',
  },
  hudDot: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    background: 'var(--accent)',
    display: 'inline-block',
    flexShrink: 0,
  },
  hudText: {
    fontSize: 11,
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-secondary)',
    fontWeight: 500,
  },
  matchOverlay: {
    position: 'absolute',
    bottom: 30,
    right: 10,
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    borderRadius: '12px',
    padding: '8px 16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxShadow: '0 4px 16px rgba(22,163,74,0.35)',
    animation: 'fadeIn 1s ease 0.5s both',
  },
  matchLabel: {
    fontSize: 9,
    fontWeight: 700,
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: '0.12em',
    fontFamily: 'var(--font-mono)',
  },
  matchScore: {
    fontSize: 18,
    fontWeight: 800,
    color: '#fff',
    fontFamily: 'var(--font-brand)',
    lineHeight: 1.1,
  },
}

const stat = {
  wrap: {
    textAlign: 'center',
    padding: '0 24px',
  },
  value: {
    fontSize: 40,
    fontWeight: 900,
    fontFamily: 'var(--font-brand)',
    background: 'linear-gradient(135deg, var(--accent) 0%, #7c3aed 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    lineHeight: 1.1,
  },
  label: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    marginTop: 6,
    fontWeight: 500,
  },
}

const feat = {
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '28px 24px',
    boxShadow: 'var(--shadow-sm)',
    transition: 'box-shadow 0.25s, transform 0.25s, border-color 0.25s',
    cursor: 'default',
  },
  iconWrap: {
    marginBottom: 16,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 52,
    background: 'var(--accent-dim)',
    border: '1px solid rgba(59,110,248,0.2)',
    borderRadius: '14px',
    boxShadow: 'inset 0 1px 4px rgba(255,255,255,0.2)',
  },
  title: {
    fontSize: 16,
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: 10,
    letterSpacing: '-0.01em',
  },
  desc: {
    fontSize: 14,
    color: 'var(--text-secondary)',
    lineHeight: 1.65,
  },
}

const step = {
  wrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '14px 18px',
    borderRadius: 'var(--radius-md)',
    cursor: 'default',
    transition: 'all 0.3s',
    position: 'relative',
    border: '1.5px solid transparent',
    marginBottom: 6,
  },
  wrapActive: {
    background: 'var(--accent-dim)',
    border: '1.5px solid var(--accent-glow)',
    boxShadow: '0 2px 12px rgba(59,110,248,0.12)',
    transform: 'translateX(4px)',
  },
  num: {
    fontSize: 11,
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    color: 'var(--text-muted)',
    minWidth: 28,
    transition: 'color 0.3s',
  },
  numActive: {
    color: 'var(--accent)',
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--text-secondary)',
    transition: 'color 0.3s',
  },
  labelActive: {
    color: 'var(--text-primary)',
  },
  desc: {
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  activeDot: {
    position: 'absolute',
    right: 16,
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: 'var(--accent)',
    boxShadow: '0 0 0 0 var(--accent)',
    animation: 'pulse-glow 1.5s infinite',
  },
}

const land = {
  root: {
    minHeight: '100vh',
    background: 'var(--bg-base)',
    fontFamily: 'var(--font-sans)',
    overflowX: 'hidden',
  },
  /* Header */
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 50,
    background: 'rgba(var(--bg-surface-rgb, 255, 255, 255), 0.88)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderBottom: '1px solid var(--border)',
    boxShadow: '0 1px 3px rgba(15,23,42,0.06)',
  },
  headerInner: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '0 32px',
    height: 64,
    display: 'flex',
    alignItems: 'center',
    gap: 32,
  },
  logoWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    textDecoration: 'none',
  },
  logoIcon: {
    width: 38,
    height: 38,
    background: 'linear-gradient(135deg, var(--accent), #7c3aed)',
    borderRadius: '11px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 3px 12px rgba(59,110,248,0.35)',
  },
  logoText: {
    fontFamily: 'var(--font-brand)',
    fontSize: 22,
    fontWeight: 800,
    letterSpacing: '-0.02em',
    background: 'linear-gradient(135deg, var(--accent) 0%, #7c3aed 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  nav: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    gap: 24,
  },
  navLink: {
    padding: '6px 16px',
    borderRadius: 'var(--radius-sm)',
    fontSize: 14,
    fontWeight: 500,
    color: 'var(--text-secondary)',
    textDecoration: 'none',
    transition: 'all 0.18s',
  },
  navBtn: {
    background: 'linear-gradient(135deg, var(--accent), #7c3aed)',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    padding: '9px 20px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 2px 10px rgba(59,110,248,0.3)',
    transition: 'all 0.18s',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  /* Hero */
  hero: {
    position: 'relative',
    minHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroBg: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    zIndex: 0,
  },
  blob1: {
    position: 'absolute',
    top: '-10%',
    right: '-5%',
    width: 600,
    height: 600,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(59,110,248,0.12) 0%, transparent 70%)',
  },
  blob2: {
    position: 'absolute',
    bottom: '-10%',
    left: '-5%',
    width: 500,
    height: 500,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(124,58,237,0.10) 0%, transparent 70%)',
  },
  gridOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundImage: `
      linear-gradient(rgba(59,110,248,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(59,110,248,0.04) 1px, transparent 1px)
    `,
    backgroundSize: '48px 48px',
  },
  heroInner: {
    position: 'relative',
    zIndex: 1,
    maxWidth: 1200,
    margin: '0 auto',
    padding: '80px 32px 60px',
    display: 'grid',
    gridTemplateColumns: '1.2fr 0.8fr',
    gap: 40,
    alignItems: 'center',
  },
  heroLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
    animation: 'fadeInUp 0.7s ease both',
  },
  heroPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    background: 'var(--accent-dim)',
    border: '1px solid var(--accent-glow)',
    borderRadius: '100px',
    padding: '6px 16px',
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--accent)',
    width: 'fit-content',
  },
  heroPillDot: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    background: 'var(--accent)',
    display: 'inline-block',
    animation: 'pulse-glow 1.8s infinite',
  },
  heroH1: {
    fontSize: 56,
    fontWeight: 900,
    fontFamily: 'var(--font-brand)',
    letterSpacing: '-0.03em',
    color: 'var(--text-primary)',
    lineHeight: 1.12,
  },
  heroH1Accent: {
    background: 'linear-gradient(135deg, var(--accent) 0%, #7c3aed 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  heroSub: {
    fontSize: 17,
    color: 'var(--text-secondary)',
    lineHeight: 1.65,
    maxWidth: 480,
  },
  heroCTAs: {
    display: 'flex',
    gap: 14,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  ctaPrimary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 10,
    background: 'linear-gradient(135deg, var(--accent) 0%, #7c3aed 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '100px',
    padding: '16px 32px',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 8px 24px rgba(59,110,248,0.3)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    fontFamily: 'var(--font-brand)',
    letterSpacing: '-0.01em',
  },
  ctaSecondary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 15,
    fontWeight: 600,
    color: 'var(--text-primary)',
    textDecoration: 'none',
    background: 'transparent',
    border: '2px solid var(--border)',
    borderRadius: '100px',
    padding: '14px 28px',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  },
  heroTrust: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
  },
  trustChip: {
    fontSize: 12,
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-muted)',
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    padding: '3px 10px',
  },
  heroRight: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    animation: 'fadeIn 1s ease 0.3s both',
  },
  scrollHint: {
    position: 'absolute',
    bottom: 32,
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    animation: 'fadeIn 1s ease 1s both',
  },
  scrollArrow: {
    fontSize: 20,
    color: 'var(--text-muted)',
    animation: 'float 2s ease-in-out infinite',
  },
  /* Stats */
  statsSection: {
    background: 'var(--bg-surface)',
    borderTop: '1px solid var(--border)',
    borderBottom: '1px solid var(--border)',
    padding: '48px 32px',
  },
  statsInner: {
    maxWidth: 900,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 0,
  },
  statsDivider: {
    width: 1,
    height: 60,
    background: 'var(--border)',
    margin: '0 8px',
  },
  /* Sections */
  section: {
    padding: '96px 32px',
  },
  sectionInner: {
    maxWidth: 1200,
    margin: '0 auto',
  },
  sectionHead: {
    textAlign: 'center',
    marginBottom: 56,
  },
  sectionTag: {
    display: 'inline-block',
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: 'var(--accent)',
    background: 'var(--accent-dim)',
    border: '1px solid var(--accent-glow)',
    borderRadius: '100px',
    padding: '4px 14px',
    marginBottom: 16,
  },
  sectionH2: {
    fontSize: 38,
    fontWeight: 800,
    fontFamily: 'var(--font-brand)',
    letterSpacing: '-0.025em',
    color: 'var(--text-primary)',
    marginBottom: 14,
  },
  sectionSub: {
    fontSize: 16,
    color: 'var(--text-secondary)',
    maxWidth: 520,
    margin: '0 auto',
    lineHeight: 1.65,
  },
  featGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 20,
  },
  /* Pipeline */
  pipelineSection: {
    padding: '96px 32px',
    background: 'var(--bg-surface)',
  },
  pipelineLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 48,
    alignItems: 'start',
  },
  pipelineSteps: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },
  pipelineVisual: {
    position: 'sticky',
    top: 80,
  },
  pipelineCard: {
    position: 'relative',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0))',
    backgroundColor: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: '48px 40px',
    boxShadow: '0 12px 48px rgba(15,23,42,0.05)',
    textAlign: 'center',
    minHeight: 320,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    transition: 'all 0.4s ease',
    overflow: 'hidden',
  },
  pipelineIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--accent), #7c3aed)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 20px rgba(59,110,248,0.4)',
    marginBottom: 8,
  },
  pipelineIcon: {
    animation: 'scaleIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
  pipelineCardTitle: {
    fontSize: 22,
    fontWeight: 800,
    fontFamily: 'var(--font-brand)',
    color: 'var(--text-primary)',
    letterSpacing: '-0.02em',
  },
  pipelineCardDesc: {
    fontSize: 14,
    color: 'var(--text-secondary)',
    lineHeight: 1.65,
    maxWidth: 320,
  },
  stepDots: {
    display: 'flex',
    gap: 8,
    marginTop: 8,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    transition: 'all 0.3s',
  },
  /* CTA Banner */
  ctaBanner: {
    background: 'linear-gradient(135deg, var(--accent) 0%, #7c3aed 100%)',
    padding: '72px 32px',
  },
  ctaBannerInner: {
    maxWidth: 1000,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 32,
    flexWrap: 'wrap',
  },
  ctaBannerLeft: {
    flex: 1,
  },
  ctaBannerH2: {
    fontSize: 34,
    fontWeight: 800,
    fontFamily: 'var(--font-brand)',
    color: '#fff',
    letterSpacing: '-0.02em',
    marginBottom: 10,
  },
  ctaBannerSub: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 1.6,
  },
  ctaBannerBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 10,
    background: '#fff',
    color: 'var(--accent)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    padding: '16px 32px',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
    transition: 'all 0.2s',
    fontFamily: 'var(--font-brand)',
    whiteSpace: 'nowrap',
  },
  /* Footer */
  footer: {
    background: 'var(--bg-elevated)',
    padding: '28px 32px',
    borderTop: '1px solid var(--border)',
  },
  footerInner: {
    maxWidth: 1200,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  footerLogo: {
    fontFamily: 'var(--font-brand)',
    fontSize: 18,
    fontWeight: 800,
    color: 'var(--text-primary)',
    letterSpacing: '-0.02em',
  },
  footerCopy: {
    fontSize: 12,
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
  },
}
