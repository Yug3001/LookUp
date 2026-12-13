/**
 * components/ResultCard.jsx
 * Premium result display: decision badge, matched reference photo,
 * similarity score ring, quality metrics, and top candidates with thumbnails.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

const DECISION_META = {
  MATCH:            { label: 'Match',            emoji: '✓', color: 'var(--match)',     dim: 'var(--match-dim)',     border: 'rgba(34,197,94,0.25)' },
  NO_MATCH:         { label: 'No Match',         emoji: '✕', color: 'var(--no-match)',  dim: 'var(--no-match-dim)',  border: 'rgba(239,68,68,0.25)' },
  UNCERTAIN:        { label: 'Pending Review',   emoji: '?', color: 'var(--uncertain)', dim: 'var(--uncertain-dim)', border: 'rgba(245,158,11,0.25)' },
  REJECTED_QUALITY: { label: 'Quality Rejected', emoji: '⚠', color: 'var(--no-match)',  dim: 'var(--no-match-dim)',  border: 'rgba(239,68,68,0.25)' },
  NO_FACE:          { label: 'No Face Detected', emoji: '⊘', color: 'var(--no-match)',  dim: 'var(--no-match-dim)',  border: 'rgba(239,68,68,0.25)' },
}

const QUALITY_KEYS = [
  { key: 'blur',       label: 'Sharpness'  },
  { key: 'brightness', label: 'Brightness' },
  { key: 'contrast',   label: 'Contrast'   },
  { key: 'resolution', label: 'Resolution' },
  { key: 'pose',       label: 'Pose'       },
  { key: 'occlusion',  label: 'Occlusion'  },
  { key: 'noise',      label: 'Noise'      },
]

function scoreColor(v) {
  if (v >= 0.7) return 'var(--match)'
  if (v >= 0.4) return 'var(--uncertain)'
  return 'var(--no-match)'
}

function ScoreBar({ value }) {
  const color = scoreColor(value)
  return (
    <div style={s.barTrack}>
      <div style={{ ...s.barFill, width: `${Math.round(value * 100)}%`, background: color }} />
    </div>
  )
}

/* Circular score arc using SVG */
function ScoreArc({ value, color, size = 96 }) {
  const r = 38
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - value)
  return (
    <svg width={size} height={size} viewBox="0 0 96 96">
      <circle cx="48" cy="48" r={r} fill="none" stroke="var(--border)" strokeWidth="7" />
      <circle
        cx="48" cy="48" r={r}
        fill="none"
        stroke={color}
        strokeWidth="7"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 48 48)"
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
      <text x="48" y="53" textAnchor="middle" fontSize="15" fontWeight="700" fill={color} fontFamily="var(--font-mono)">
        {(value * 100).toFixed(0)}%
      </text>
    </svg>
  )
}

export default function ResultCard({ result }) {
  if (!result) return null

  const meta = DECISION_META[result.decision] || DECISION_META['NO_FACE']
  const sim  = result.similarity_score ?? 0
  const qual = result.quality_scores?.overall ?? 0

  return (
    <div style={s.card}>

      {/* ── Header: badge + event ID ─────────────────────────── */}
      <div style={s.headerRow}>
        <span style={{ ...s.badge, color: meta.color, background: meta.dim, border: `1px solid ${meta.border}` }}>
          {meta.emoji}&nbsp;&nbsp;{meta.label}
        </span>
        <span style={s.eventId} className="mono">#{result.match_event_id}</span>
      </div>

      {/* ── MATCH hero block ─────────────────────────────────── */}
      {result.decision === 'MATCH' && result.matched_identity && (
        <div style={{ ...s.heroBlock, borderColor: meta.border, background: meta.dim }}>
          {/* Matched gallery thumbnail */}
          <div style={s.heroThumb}>
            {result.matched_photo_path ? (
              <img
                src={`${API_BASE}/${result.matched_photo_path}`}
                alt="Matched reference"
                style={s.heroThumbImg}
                onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
              />
            ) : null}
            <div style={{ ...s.heroThumbFallback, display: result.matched_photo_path ? 'none' : 'flex' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={meta.color} strokeWidth="1.5">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <div style={{ ...s.heroThumbLabel, color: meta.color }}>Gallery match</div>
          </div>

          {/* Identity info */}
          <div style={s.heroInfo}>
            <span style={s.heroSubtitle}>Matched identity</span>
            <span style={{ ...s.heroName, color: meta.color }}>{result.matched_identity}</span>
            <span style={s.heroScore} className="mono">
              {(sim * 100).toFixed(1)}% similarity
            </span>
          </div>

          {/* Score arc */}
          <ScoreArc value={sim} color={meta.color} />
        </div>
      )}

      {/* ── Non-match messages ───────────────────────────────── */}
      {result.decision === 'UNCERTAIN' && (
        <div style={{ ...s.alertBox, color: meta.color, background: meta.dim, borderColor: meta.border }}>
          <strong>Borderline match</strong> — this result is near the decision threshold and has been queued for human review.
        </div>
      )}
      {(result.decision === 'REJECTED_QUALITY' || result.decision === 'NO_FACE') && (
        <div style={{ ...s.alertBox, color: meta.color, background: meta.dim, borderColor: meta.border }}>
          {result.message}
        </div>
      )}

      {/* ── Similarity Score bar (non-match) ─────────────────── */}
      {result.similarity_score != null && result.decision !== 'MATCH' && (
        <div style={s.section}>
          <div style={s.sectionHead}>
            <span style={s.sectionLabel}>Similarity Score</span>
            <span style={{ ...s.scoreVal, color: scoreColor(sim) }} className="mono">
              {(sim * 100).toFixed(1)}%
            </span>
          </div>
          <ScoreBar value={sim} />
          <span style={s.thresholdHint} className="mono">
            threshold: {result.threshold_used != null ? (result.threshold_used * 100).toFixed(0) : '—'}%
          </span>
        </div>
      )}

      {/* ── Image Quality ─────────────────────────────────────── */}
      {result.quality_scores && (
        <div style={s.section}>
          <div style={s.sectionHead}>
            <span style={s.sectionLabel}>Image Quality</span>
            <span style={{ ...s.scoreVal, color: scoreColor(qual) }} className="mono">
              {(qual * 100).toFixed(0)}%
            </span>
          </div>
          <div style={s.qualGrid}>
            {QUALITY_KEYS.map(({ key, label }) => {
              const val = result.quality_scores[key]
              if (val == null) return null
              return (
                <div key={key} style={s.qualItem}>
                  <div style={s.qualItemHead}>
                    <span style={s.qualLabel}>{label}</span>
                    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: scoreColor(val) }}>
                      {(val * 100).toFixed(0)}%
                    </span>
                  </div>
                  <ScoreBar value={val} />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Top Candidates with thumbnails ───────────────────── */}
      {result.top_candidates?.length > 0 && (
        <div style={s.section}>
          <span style={s.sectionLabel}>Top Candidates</span>
          <div style={s.candidateList}>
            {result.top_candidates.map((c, i) => {
              const isTop = i === 0
              const cColor = scoreColor(c.similarity_score)
              return (
                <div
                  key={i}
                  style={{
                    ...s.candidateRow,
                    ...(isTop ? s.candidateRowTop : {}),
                    borderColor: isTop ? `${cColor}44` : 'var(--border-subtle)',
                  }}
                >
                  {/* Rank */}
                  <span style={s.candidateRank} className="mono">{i + 1}</span>

                  {/* Thumbnail */}
                  <div style={s.candidateThumb}>
                    {c.matched_photo_path ? (
                      <img
                        src={`${API_BASE}/${c.matched_photo_path}`}
                        alt={c.person_name}
                        style={s.candidateThumbImg}
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                      />
                    ) : null}
                    <div style={{ ...s.candidateThumbFallback, display: c.matched_photo_path ? 'none' : 'flex' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                      </svg>
                    </div>
                  </div>

                  {/* Name + folder label */}
                  <div style={s.candidateInfo}>
                    <span style={s.candidateName}>{c.person_name}</span>
                    <span style={s.candidateFolder}>Folder: {c.person_name}</span>
                  </div>

                  {/* Score pill */}
                  <span style={{ ...s.candidateScore, color: cColor, background: `${cColor}18`, border: `1px solid ${cColor}33` }} className="mono">
                    {(c.similarity_score * 100).toFixed(1)}%
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

/* ── Styles ──────────────────────────────────────────────────── */
const s = {
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 24,
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },

  /* Header */
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '5px 14px',
    borderRadius: 100,
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: '0.02em',
  },
  eventId: {
    fontSize: 11,
    color: 'var(--text-muted)',
  },

  /* Hero block (MATCH state) */
  heroBlock: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    padding: '16px 18px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  heroThumb: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 5,
    flexShrink: 0,
  },
  heroThumbImg: {
    width: 72,
    height: 72,
    objectFit: 'cover',
    borderRadius: 'var(--radius-sm)',
    display: 'block',
    border: '2px solid rgba(255,255,255,0.15)',
  },
  heroThumbFallback: {
    width: 72,
    height: 72,
    borderRadius: 'var(--radius-sm)',
    background: 'rgba(0,0,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroThumbLabel: {
    fontSize: 10,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  heroInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  heroSubtitle: {
    fontSize: 11,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    fontWeight: 600,
  },
  heroName: {
    fontSize: 22,
    fontWeight: 800,
    letterSpacing: '-0.02em',
  },
  heroScore: {
    fontSize: 13,
    color: 'var(--text-muted)',
  },

  /* Alert box */
  alertBox: {
    padding: '12px 16px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid',
    fontSize: 13,
    lineHeight: 1.5,
    marginBottom: 20,
  },

  /* Section */
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    paddingTop: 18,
    marginTop: 4,
    borderTop: '1px solid var(--border-subtle)',
  },
  sectionHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  scoreVal: {
    fontSize: 14,
    fontWeight: 700,
  },
  thresholdHint: {
    fontSize: 11,
    color: 'var(--text-muted)',
    marginTop: -4,
  },

  /* Score bar */
  barTrack: {
    height: 5,
    background: 'var(--border)',
    borderRadius: 100,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 100,
    transition: 'width 0.5s ease',
  },

  /* Quality grid */
  qualGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
    gap: '10px 20px',
  },
  qualItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  qualItemHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qualLabel: {
    fontSize: 12,
    color: 'var(--text-secondary)',
  },

  /* Candidates */
  candidateList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  candidateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px 14px',
    background: 'var(--bg-elevated)',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid',
    transition: 'border-color 0.15s',
    minHeight: 44,
  },
  candidateRowTop: {
    background: 'var(--bg-surface)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  candidateRank: {
    fontSize: 11,
    color: 'var(--text-muted)',
    minWidth: 14,
  },
  candidateThumb: {
    width: 44,
    height: 44,
    borderRadius: 6,
    overflow: 'hidden',
    flexShrink: 0,
    border: '1px solid var(--border)',
  },
  candidateThumbImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  candidateThumbFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg-elevated)',
  },
  candidateInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    minWidth: 0,
  },
  candidateName: {
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  candidateFolder: {
    fontSize: 11,
    color: 'var(--text-muted)',
  },
  candidateScore: {
    padding: '3px 10px',
    borderRadius: 100,
    fontSize: 12,
    fontWeight: 700,
    flexShrink: 0,
  },
}
