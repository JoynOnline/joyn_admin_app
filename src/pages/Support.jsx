import { useState } from 'react'
import { api } from '../api'
import { Btn, Card, Field, Loading, Row, Status, Two, useAct, useApi, useMobile } from '../components/ui'

export default function Support() {
  const m = useMobile()
  const act = useAct()
  const [sel, setSel] = useState(null)
  const [text, setText] = useState('')
  const [tickets, reload] = useApi(() => api.tickets())
  if (!tickets) return <Loading />
  const t = tickets.find((x) => x.id === sel) || tickets[0]
  const item = (x) => m ? (
    <button key={x.id} className="lc" style={{ textAlign: 'left', font: 'inherit', color: 'inherit', cursor: 'pointer' }} onClick={() => setSel(x.id)}>
      <span className="lc-h"><b>{x.subject}</b><Status s={x.status} /></span><span className="lc-s">{x.tenant}</span></button>
  ) : (
    <button key={x.id} className={'tk ' + (x.id === t.id ? 'on' : '')} onClick={() => setSel(x.id)}>
      <span><b>{x.subject}</b><br /><span className="mute">{x.tenant}</span></span><Status s={x.status} /></button>)
  const thread = (
    <Card title={t.subject}>
      {t.thread.map((x, i) => <div key={i} className={'msg ' + (x.me ? 'me' : '')}>{m && x.short ? x.short : x.text}</div>)}
      {t.status !== 'SOLVED' && <>
        <Field label="Reply"><textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <div className="bar">
          <Btn p className="mfull" disabled={!text.trim()} onClick={() => { act(() => api.reply(t.id, text), 'Reply sent.', reload); setText('') }}>Send reply</Btn>
          <Btn className="mfull" onClick={() => act(() => api.solve(t.id), 'Marked solved.', reload)}>Mark solved</Btn></div></>}
    </Card>)
  return m ? <>{tickets.map(item)}{thread}</> : <Two><Card title="Tickets">{tickets.map(item)}</Card>{thread}</Two>
}
