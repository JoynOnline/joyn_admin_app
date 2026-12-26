import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { kindOf, labelOf } from '../lib'
import { Icon } from './icons'
export { Icon }

export const Chip = ({ k, children }) => <span className={'chip ' + (k || '')}>{children}</span>
export const Status = ({ s }) => <Chip k={kindOf(s)}>{labelOf(s)}</Chip>
export const Card = ({ title, children, className = '' }) => (
  <section className={'card ' + className}>{title && <h3>{title}</h3>}{children}</section>
)
export const Kpi = ({ label, value, sub, k = '', icon }) => (
  <div className="card kpi">{icon && <span className="kpi-i"><Icon name={icon} size={17} /></span>}<small>{label}</small><b>{value}</b>{sub && <span className={k}>{sub}</span>}</div>
)
export const Grid = ({ kp, children }) => <div className={'grid ' + (kp ? 'kp' : '')}>{children}</div>
export const Two = ({ children }) => <div className="two">{children}</div>
export const Note = ({ children }) => <div className="note">{children}</div>
export const Row = ({ label, children }) => <div className="row"><span>{label}</span><span>{children}</span></div>
export const Btn = ({ p, d, full, className = '', ...rest }) => (
  <button className={`btn ${p ? 'p' : ''} ${d ? 'd' : ''} ${full ? 'full' : ''} ${className}`} {...rest} />
)
export const Toggle = ({ on, onChange, label }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} className={'sw ' + (on ? 'on' : '')} onClick={() => onChange(!on)}><i /></button>
)
export const Field = ({ label, children, ...rest }) => (
  <label className="field"><span>{label}</span>{children || <input {...rest} />}</label>
)
export const Select = ({ label, options, ...rest }) => (
  <Field label={label}><select {...rest}>{options.map((o) => (typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o.v} value={o.v}>{o.t}</option>))}</select></Field>
)
// Two-letter monogram for a business name, used in tables.
export const Mono = ({ name }) => <span className="mono" aria-hidden="true">{name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</span>
// A label, a count and a thin bar showing the share of the total.
export const Meter = ({ label, value, total }) => (
  <div className="meter"><div className="meter-h"><span>{label}</span><b>{value.toLocaleString('en-IN')}</b></div><div className="meter-t"><i style={{ width: (value / total) * 100 + '%' }} /></div></div>
)
export const Chips = ({ options, value, onChange }) => (
  <div className="chips">{options.map((o) => <button key={o} className={'fc ' + (o === value ? 'on' : '')} onClick={() => onChange(o)}>{o}</button>)}</div>
)

// cols: [{ h: 'Header', r: (row) => node }]. On phones every row turns into a card (see styles.css).
export function Table({ cols, rows, empty = 'Nothing here yet.', onRow, scroll, active }) {
  if (!rows.length) return <p className="mute">{empty}</p>
  return (
    <div className={'tw' + (scroll ? ' scroll' : '')}><table className="tbl">
      <thead><tr>{cols.map((c) => <th key={c.h}>{c.h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => (
        <tr key={r.id ?? i} className={(onRow ? 'click' : '') + (active != null && active === r.id ? ' sel' : '')} onClick={onRow ? () => onRow(r) : undefined}>
          {cols.map((c) => <td key={c.h} data-label={c.h}>{c.r(r)}</td>)}
        </tr>))}
      </tbody>
    </table></div>
  )
}

const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }) {
  const [msg, setMsg] = useState('')
  const show = useCallback((m) => setMsg(m), [])
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 4500); return () => clearTimeout(t) }, [msg])
  return <ToastCtx.Provider value={show}>{children}{msg && <div className="toast" role="status">{msg}</div>}</ToastCtx.Provider>
}

// const [data, reload, error] = useApi(() => api.tenants(), [deps])
// While new data loads, the previous data stays in `data` (so lists do not flash). A failed call sets `error`.
export function useApi(fn, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let live = true
    setError(null)
    fn().then((d) => live && setData(d), (e) => live && setError(e))
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  return [data, () => setTick((t) => t + 1), error]
}

// Runs an API call, shows a toast, reloads the list. Errors are shown instead of crashing.
export function useAct() {
  const toast = useToast()
  return async (fn, ok, reload) => {
    try { const r = await fn(); if (ok) toast(typeof ok === 'function' ? ok(r) : ok); reload && reload(); return r }
    catch (e) { toast(e.message); return null }
  }
}
export const Loading = () => <p className="mute">Loading...</p>

// True on phones (same breakpoint as styles.css). The Figma file has a separate mobile layout, so pages switch on it.
export function useMobile() {
  const q = '(max-width: 820px)'
  const get = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(q).matches
  const [m, setM] = useState(get)
  useEffect(() => {
    if (!window.matchMedia) return
    const mq = window.matchMedia(q); const f = () => setM(mq.matches)
    mq.addEventListener('change', f); return () => mq.removeEventListener('change', f)
  }, [])
  return m
}

// Desktop: a card with a table. Phone: one small card per row, built by `m(row)` -> { title, chip, sub, action }.
export function Listing({ title, rows, cols, m, onRow, scroll, active, empty = 'Nothing here yet.' }) {
  const mobile = useMobile()
  if (mobile && m) {
    if (!rows.length) return <p className="mute">{empty}</p>
    const list = rows.map((r, i) => {
      const x = m(r)
      return (
        <div className="lc" key={r.id ?? i} onClick={onRow ? () => onRow(r) : undefined}>
          <div className="lc-h"><b>{x.title}</b>{x.chip}</div>
          {x.sub && <div className="lc-s">{x.sub}</div>}
          {x.action}
        </div>)
    })
    return scroll ? <div className="lscroll">{list}</div> : <>{list}</>
  }
  return <Card title={title}><Table rows={rows} cols={cols} onRow={onRow} empty={empty} scroll={scroll} active={active} /></Card>
}
