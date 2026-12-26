import { useEffect, useState } from 'react'
import { useNavigate, useOutletContext, useParams, Link } from 'react-router-dom'
import { api, MOCK } from '../api'
import { Btn, Card, Chip, Chips, Grid, Kpi, Listing, Loading, Mono, Row, Status, Table, useAct, useApi, useMobile } from '../components/ui'
import { downloadCsv, fmtDMY, fmtDT, rel } from '../lib'
import '../tenants.css'

const PAGE = 20
const STATUS = ['All', 'Active', 'Blocked']
const n = (v) => (v == null ? 0 : Number(v)).toLocaleString('en-IN')

// 9812582105 -> +91 98125 82105. Never cut off, never wrapped.
function phoneText(p) {
  if (!p) return '-'
  const d = String(p).replace(/\D/g, '')
  const t = d.length === 12 && d.startsWith('91') ? d.slice(2) : d
  return t.length === 10 ? `+91 ${t.slice(0, 5)} ${t.slice(5)}` : String(p)
}
const Num = ({ v }) => <span className="nw">{v}</span>
const Phone = ({ v }) => <Num v={phoneText(v)} />
const ago = (d) => (d ? rel(d) : 'No activity yet')
const size = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB')
const place = (t) => [t.city, t.state].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ')

// A spreadsheet treats a cell starting with = + - @ as a formula. Business names are typed by users, so neutralise them.
const safe = (v) => (typeof v === 'string' && /^[=+\-@\t\r]/.test(v) && !/^\+?[\d\s]+$/.test(v) ? "'" + v : v)

function useDebounced(value, ms) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}

function Fail({ error, retry }) {
  return (
    <Card>
      <div className="tn-fail" role="alert"><b>Could not load businesses</b><span>{error.message}</span><Btn onClick={retry}>Try again</Btn></div>
    </Card>
  )
}

/* ---------- Detail (used beside the list on desktop and as its own page on phones) ---------- */
function Panel({ t, reload, bare }) {
  const act = useAct()
  const blocked = t.status === 'BLOCKED'
  const toggle = () => window.confirm(blocked ? `Unblock ${t.name}?` : `Block ${t.name}? The owner and team will not be able to use the app.`) &&
    act(() => api.blockToggle(t.id, !blocked), blocked ? 'Business unblocked.' : 'Business blocked.', reload)
  const reset = () => window.confirm('Clear the saved device (push registration) for the owner and the team?') &&
    act(() => api.resetDevice(t.id), 'Device cleared. It registers again on the next app login.', reload)
  const team = t.team || []
  const sub = [t.businessType, t.category].filter(Boolean).join(' · ') || 'Business'
  return (
    <div className="tn-panel">
      <div className="tn-head">
        <span className="tn-mono"><Mono name={t.name} /></span>
        <div className="tn-id">
          {!bare && <h2>{t.name}</h2>}
          <p>{sub}{place(t) ? ' · ' + place(t) : ''}</p>
        </div>
        <Status s={t.status} />
      </div>
      {blocked && <div className="note er">Marked blocked{t.blockedAt ? ' on ' + fmtDMY(t.blockedAt) : ''}. {!MOCK && 'Enforcement is not included in this read-only release.'}</div>}
      {MOCK && <div className="tn-actions">
        <Btn className="mfull" onClick={reset}>Reset device</Btn>
        <Btn d={!blocked} className="mfull" onClick={toggle}>{blocked ? 'Unblock' : 'Block'}</Btn>
      </div>}

      <section className="tn-sec">
        <h4>Usage</h4>
        <div className="tn-stats">
          {[['Sale invoices', t.counts.sales], ['Purchase bills', t.counts.purchases], ['Items', t.counts.items], ['Parties', t.counts.parties], ['Team', t.counts.team], ['Payments', t.counts.payments]]
            .filter(([, v]) => v != null).map(([k, v]) => <div key={k}><b>{n(v)}</b><span>{k}</span></div>)}
        </div>
      </section>

      <section className="tn-sec">
        <h4>Owner</h4>
        <Row label="Name">{t.owner.name || '-'}</Row>
        <Row label="Phone"><Phone v={t.owner.phone} /></Row>
        <Row label="Email">{t.owner.email || '-'}</Row>
        {t.owner.verified != null && <Row label="Account verified">{t.owner.verified ? 'Yes' : 'No'}</Row>}
        <Row label="Account created">{fmtDMY(t.owner.joined || t.joined)}</Row>
        <Row label="Device">{t.owner.pushDevice ? 'Registered for push' : 'Not registered'}</Row>
      </section>

      <section className="tn-sec">
        <h4>Business</h4>
        <Row label="GST number"><Num v={t.gst || '-'} /></Row>
        <Row label="Business phone"><Phone v={t.phone} /></Row>
        {t.email && <Row label="Business email">{t.email}</Row>}
        {(t.address || place(t)) && <Row label="Address">{[t.address, place(t), t.pincode].filter(Boolean).join(', ')}</Row>}
        <Row label="Joined">{fmtDMY(t.joined)}</Row>
        <Row label="Last business activity">{ago(t.lastActive)}</Row>
      </section>

      <section className="tn-sec">
        <h4>Team members <em>{team.length}</em></h4>
        {team.length === 0 ? <p className="mute tn-empty">No team members added.</p> : (
          <ul className="tn-people">
            {team.map((p) => (
              <li key={p.id}>
                <span className="avatar">{(p.name || '?')[0].toUpperCase()}</span>
                <div className="tn-who"><b>{p.name}</b><span>{p.role}{p.phone ? ' · ' : ''}{p.phone && <Num v={phoneText(p.phone)} />}</span></div>
                <div className="tn-side"><Chip k={p.active ? 'ok' : ''}>{p.active ? 'Active' : 'Inactive'}</Chip><small>{p.lastLogin ? 'Seen ' + rel(p.lastLogin) : 'Never signed in'}</small></div>
              </li>))}
          </ul>)}
      </section>

      <section className="tn-sec">
        <h4>Cloud backup</h4>
        {t.backup && t.backup.count > 0 ? (<>
          <Row label="Last backup">{fmtDT(t.backup.lastAt)}</Row>
          <Row label="From device">{t.backup.lastDevice || '-'}</Row>
          <Row label="Backups kept">{n(t.backup.count)} · {size(t.backup.bytes)}</Row>
        </>) : <p className="mute tn-empty">{t.backup ? 'No backups yet.' : 'Backup information unavailable.'}</p>}
      </section>

      <p className="tn-foot">Invoice and party details stay hidden from admins. Only counts are shown.</p>
    </div>
  )
}

/* ---------- List page ---------- */
export function Tenants() {
  const nav = useNavigate()
  const m = useMobile()
  const act = useAct()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('All')
  const [sel, setSel] = useState(null)
  const dq = useDebounced(q.trim(), 300)
  // The page number belongs to one search + filter; changing either starts again at page 1.
  const key = dq + '|' + status
  const [pg, setPg] = useState({ key: '', page: 1 })
  const page = pg.key === key ? pg.page : 1
  const go = (p) => setPg({ key, page: p })

  const requestKey = key + '|' + page
  const [result, reload, error] = useApi(async () => ({ ...(await api.businessList({ q: dq, status, page, limit: PAGE })), requestKey }), [dq, status, page])
  const res = result?.requestKey === requestKey ? result : null
  const rows = res && res.rows
  const cur = !m && rows && (rows.find((t) => t.id === sel) || rows[0])
  const [d, reloadD, dError] = useApi(() => (cur ? api.business(cur.id) : Promise.resolve(null)), [cur && cur.id])
  const refresh = () => { reload(); reloadD() }

  const exportCsv = () => act(async () => {
    const all = await api.businessList({ q: dq, status, page: 1, limit: 100 })
    if (all.total > 10000) throw new Error('Too many businesses to export at once. Narrow your search.')
    const total = all.total
    for (let p = 2; p <= Math.ceil(total / all.limit); p++) {
      const next = await api.businessList({ q: dq, status, page: p, limit: all.limit })
      all.rows.push(...next.rows)
    }
    all.rows = [...new Map(all.rows.map(row => [row.id, row])).values()]
    downloadCsv('businesses.csv',
      ['Business', 'Owner', 'Phone', 'Email', 'GST number', 'City', 'State', 'Joined', 'Last active', 'Sale invoices', 'Purchase bills', 'Items', 'Parties', 'Team', 'Status'],
      all.rows.map((t) => [t.name, t.owner.name, t.phone || t.owner.phone, t.owner.email || t.email, t.gst, t.city, t.state, fmtDMY(t.joined), t.lastActive ? fmtDT(t.lastActive) : '',
        t.counts.sales, t.counts.purchases, t.counts.items, t.counts.parties, t.counts.team, t.status].map(safe)))
    return all
  }, (r) => `Exported ${r.rows.length} of ${r.total} businesses.`)

  const s = res && res.summary
  const total = res ? res.total : 0
  const from = total ? (page - 1) * PAGE + 1 : 0
  const to = Math.min(page * PAGE, total)

  return (<>
    {s && (
      <Grid kp>
        <Kpi icon="store" label="Businesses" value={n(s.businesses)} sub={`${n(s.active)} not marked blocked`} />
        <Kpi icon="users" label="Registered users" value={n(s.users)} sub="All registered accounts" k="mute" />
        <Kpi icon="grid" label="New this week" value={n(s.newThisWeek)} sub="Businesses created in 7 days" />
        <Kpi icon="shield" label="Blocked" value={n(s.blocked)} sub={s.blocked ? 'Marked blocked' : 'None'} k={s.blocked ? 'er' : 'mute'} />
      </Grid>)}

    <div className="bar c tn-bar">
      <input aria-label="Search" style={{ flex: 1, minWidth: 180 }} placeholder="Search business, owner, email, phone or GST" value={q} onChange={(e) => setQ(e.target.value)} />
      <Chips options={STATUS} value={status} onChange={setStatus} />
      {!m && <Btn onClick={exportCsv}>Export CSV</Btn>}
    </div>

    {error ? <Fail error={error} retry={reload} /> : !res ? <Loading /> : (
      <div className="tn-split">
        <div className="tn-main">
          {m ? (
            <Listing title="All businesses" rows={rows} onRow={(t) => nav('/tenants/' + t.id)} scroll empty="No businesses match your search."
              m={(t) => ({ title: t.name, chip: <Status s={t.status} />, sub: `${phoneText(t.phone || t.owner.phone)} · ${t.owner.name || '-'}\n${n(t.counts.invoices)} invoices · ${ago(t.lastActive)}` })} />
          ) : (
            <Card title="All businesses" className="tn-card">
              <Table rows={rows} onRow={(t) => setSel(t.id)} active={cur && cur.id} empty="No businesses match your search." cols={[
                { h: 'Business', r: (t) => <span className="biz tn-biz"><Mono name={t.name} /><span><b>{t.name}</b><small>{t.owner.name || '-'}</small></span></span> },
                { h: 'Phone', r: (t) => <Phone v={t.phone || t.owner.phone} /> },
                { h: 'Last active', r: (t) => ago(t.lastActive) },
                { h: 'Invoices', r: (t) => n(t.counts.invoices) },
                { h: 'Status', r: (t) => <Status s={t.status} /> },
              ]} />
              {total > 0 && (
                <div className="tn-pager">
                  <span className="mute">{from}-{to} of {n(total)}</span>
                  <div><Btn disabled={page <= 1} onClick={() => go(page - 1)}>Previous</Btn><Btn disabled={to >= total} onClick={() => go(page + 1)}>Next</Btn></div>
                </div>)}
            </Card>)}
          {m && total > PAGE && (
            <div className="tn-pager">
              <Btn disabled={page <= 1} onClick={() => go(page - 1)}>Previous</Btn><span className="mute">{from}-{to} of {n(total)}</span><Btn disabled={to >= total} onClick={() => go(page + 1)}>Next</Btn>
            </div>)}
        </div>

        {!m && cur && (
          <aside className="tn-aside" aria-label={'Detail: ' + cur.name}>
            <Card title={'Detail: ' + cur.name}>
              {dError ? <p className="mute">{dError.message}</p> : d && d.id === cur.id ? <Panel t={d} reload={refresh} bare /> : <Loading />}
            </Card>
          </aside>)}
      </div>)}
  </>)
}

/* ---------- Detail page for phones ---------- */
export function TenantDetail() {
  const { id } = useParams()
  const { setTitle } = useOutletContext()
  const [t, reload, error] = useApi(() => api.business(id), [id])
  useEffect(() => { if (t) setTitle(t.name) }, [t, setTitle])
  if (error) return <><div><Link className="btn" to="/tenants">Back</Link></div><Fail error={error} retry={reload} /></>
  if (!t || String(t.id) !== String(id)) return <Loading />
  return (<>
    <div><Link className="btn" to="/tenants">Back</Link></div>
    <Card><Panel t={t} reload={reload} bare /></Card>
  </>)
}
