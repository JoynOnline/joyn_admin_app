import { useState } from 'react'
import { api } from '../api'
import { Listing, Loading, useApi, useMobile } from '../components/ui'
import { fmtDT } from '../lib'

export default function Audit() {
  const m = useMobile()
  const [f, setF] = useState({ action: 'All actions', date: '' })
  const [all] = useApi(() => api.audit())
  const [rows] = useApi(() => api.audit(f), [f])
  if (!all) return <Loading />
  const actions = ['All actions', ...new Set(all.map((l) => l.action))]
  const cls = (on) => (m ? 'fc ' + (on ? 'on' : '') : 'ghost')
  const st = m ? { width: 'auto' } : { width: 'auto', flex: 'none' }
  return (<>
    <div className="bar c">
      <select aria-label="Action" className={cls(f.action === 'All actions')} style={st} value={f.action} onChange={(e) => setF({ ...f, action: e.target.value })}>{actions.map((o) => <option key={o}>{o}</option>)}</select>
      <input aria-label="Date" className={cls(!f.date)} style={st} type="text" placeholder={m ? 'Date' : 'Pick a date'} value={f.date}
        onFocus={(e) => (e.target.type = 'date')} onBlur={(e) => { if (!e.target.value) e.target.type = 'text' }} onChange={(e) => setF({ ...f, date: e.target.value })} />
    </div>
    {!rows ? <Loading /> : <Listing title="Activity" rows={rows} cols={[
      { h: 'Time', r: (l) => fmtDT(l.at) }, { h: 'Action', r: (l) => l.action }, { h: 'Target', r: (l) => l.target }, { h: 'IP', r: (l) => l.ip }]}
      m={(l) => ({ title: l.action, sub: `${l.target}\n${fmtDT(l.at)} · ${l.ip}` })} />}
  </>)
}
