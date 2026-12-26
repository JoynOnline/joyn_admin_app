import { Link } from 'react-router-dom'
import { api } from '../api'
import { Card, Grid, Kpi, Loading, Meter, Row, Two, useApi, useMobile } from '../components/ui'

// Smooth line through the points (Catmull-Rom turned into Bezier curves).
function curve(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d
}

function Signups({ data }) {
  const W = 400, H = 150, base = 138
  const pts = data.map((v, i) => [10 + (i * (W - 20)) / (data.length - 1), base - 14 - (v / 100) * 96])
  const line = curve(pts)
  const last = pts[pts.length - 1]
  const days = data.map((_, i) => new Date(Date.now() - (data.length - 1 - i) * 86400000).toLocaleDateString('en-IN', { weekday: 'short' }))
  return (
    <div className="hero-r" role="img" aria-label="New signups, last 7 days">
      <small>New signups, last 7 days</small>
      <svg viewBox={`0 0 ${W} ${H}`}>
        <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="g0" /><stop offset="1" className="g1" /></linearGradient></defs>
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={base - f * 110} y2={base - f * 110} className="gl" />)}
        <path d={`${line} L${last[0]},${base} L${pts[0][0]},${base} Z`} fill="url(#sg)" className="spark-area" />
        <path d={line} pathLength="1" className="spark-line" />
        <circle cx={last[0]} cy={last[1]} r="9" className="halo" />
        <circle cx={last[0]} cy={last[1]} r="4" className="dot" />
      </svg>
      <div className="days">{days.map((d, i) => <span key={i}>{d}</span>)}</div>
    </div>
  )
}

export default function Dashboard() {
  const m = useMobile()
  const [s] = useApi(() => api.stats())
  if (!s) return <Loading />
  const go = (to) => <Link to={to} className="go" aria-label="View">View</Link>
  const total = s.split.reduce((a, [, v]) => a + v, 0)
  return (<>
    <section className="hero">
      <div className="hero-l">
        <small>{m ? 'Businesses' : 'Total businesses'}</small>
        <b>{s.businesses.toLocaleString('en-IN')}</b>
        <span className="pill">+38 this week</span>
      </div>
      <Signups data={s.signups} />
    </section>
    <Grid kp>
      <Kpi icon="store" label="Active today" value={s.activeToday} sub="+24 since yesterday" />
      <Kpi icon="sync" label={m ? 'Sync failures' : 'Sync failures (24h)'} value={s.syncFailures} sub="Needs review" k="er" />
      <Kpi icon="chat" label={m ? 'Open tickets' : 'Open support tickets'} value={s.ticketsOpen} sub="Awaiting reply" k="wa" />
      <Kpi icon="trash" label={m ? 'Deletions' : 'Deletion requests'} value={s.deletionPending} sub="Review" k="wa" />
    </Grid>
    <Two>
      <Card title="Business activity">{s.split.map(([n, v]) => <Meter key={n} label={n} value={v} total={total} />)}</Card>
      <Card title="Needs attention">
        <Row label={m ? `${s.syncFailures} sync failures` : `${s.syncFailures} sync failures in 24 hours`}>{go('/sync')}</Row>
        <Row label={m ? `${s.ticketsOpen} tickets open over 24h` : `${s.ticketsOpen} support tickets open over 24 hours`}>{go('/support')}</Row>
        <Row label={m ? `${s.deletionPending} deletion requests` : `${s.deletionPending} deletion requests waiting for review`}>{go('/deletion')}</Row>
      </Card>
    </Two>
  </>)
}
