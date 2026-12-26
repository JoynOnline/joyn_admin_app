import { useState } from 'react'
import { api } from '../api'
import { Btn, Card, Field, Listing, Loading, Row, Select, Status, Two, useAct, useApi } from '../components/ui'
import { fmtDMY, rel } from '../lib'

const SEG = ['All users', 'Active this week', 'Inactive 30+ days']

export default function Notifications() {
  const act = useAct()
  const [n, setN] = useState({ title: 'Version 2.3.2 is live', message: 'Update now for faster invoice sharing and bug fixes.', segment: 'All users', when: 'Send now', user: null })
  const [q, setQ] = useState('')
  const [hist, reload] = useApi(() => api.notifications())
  // Search by name, owner, phone or GST as soon as 2+ characters are typed.
  const [found] = useApi(
    () => (!n.user && q.trim().length >= 2 ? api.tenants({ q, status: 'All status' }) : Promise.resolve([])),
    [q, n.user]
  )
  // Full profile of the selected user is fetched from the API.
  const uid = n.user && n.user.id
  const [profile] = useApi(() => (uid ? api.tenant(uid) : Promise.resolve(null)), [uid])
  if (!hist) return <Loading />

  const pick = (u) => { setN({ ...n, user: u }); setQ('') }
  const clear = () => { setN({ ...n, user: null }); setQ('') }
  const send = () => {
    const payload = { ...n, userId: n.user ? n.user.id : undefined, segment: n.user ? `${n.user.name} (${n.user.phone})` : n.segment }
    act(() => api.sendNotification(payload), (r) => `Saved. Target size: ${r}. Push sending is not connected yet.`, () => { clear(); reload() })
  }

  return (<>
    <Two>
      <Card title="New notification">
        <Field label="Title" value={n.title} maxLength={80} onChange={(e) => setN({ ...n, title: e.target.value })} />
        <Field label="Message"><textarea rows={2} maxLength={500} value={n.message} onChange={(e) => setN({ ...n, message: e.target.value })} /></Field>

        <Field label="Search a specific user">
          {n.user ? (
            <div className="bar c">
              <span style={{ flex: 1 }}><b>{n.user.name}</b><br /><span className="mute">{n.user.phone}</span></span>
              <Btn onClick={clear}>Remove</Btn>
            </div>
          ) : (<>
            <input aria-label="Search user" placeholder="Search name, owner, phone or GST" value={q} onChange={(e) => setQ(e.target.value)} />
            {q.trim().length >= 2 && found && (found.length
              ? found.slice(0, 6).map((t) => (
                <button type="button" key={t.id} className="tk" onClick={() => pick(t)}>
                  <span><b>{t.name}</b><br /><span className="mute">{t.owner} · {t.phone}</span></span><Status s={t.status} />
                </button>))
              : <span className="mute">No user found.</span>)}
          </>)}
        </Field>

        {n.user
          ? <span className="mute" style={{ fontSize: 12 }}>Only {n.user.name} will get this notification.</span>
          : <Select label="Or send to a group" value={n.segment} onChange={(e) => setN({ ...n, segment: e.target.value })} options={SEG} />}
        <Select label="When" value={n.when} onChange={(e) => setN({ ...n, when: e.target.value })} options={['Send now', 'Schedule']} />
        <div><Btn p className="mfull" disabled={!n.title.trim()} onClick={send}>Send notification</Btn></div>
      </Card>

      <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
        <Card title="Preview"><div className="phone"><b>{n.title}</b><span className="mute">{n.message}</span><small className="mute" style={{ fontSize: 11 }}>Joyn · now</small></div></Card>
        {n.user && (
          <Card title={'Profile: ' + n.user.name}>
            {!profile ? <Loading /> : (<>
              <Row label="Owner">{profile.owner}</Row>
              <Row label="Phone"><span style={{ whiteSpace: 'nowrap' }}>{profile.phone}</span></Row>
              <Row label="GST number"><span style={{ whiteSpace: 'nowrap' }}>{profile.gst}</span></Row>
              <Row label="Status"><Status s={profile.status} /></Row>
              <Row label="Joined">{fmtDMY(profile.joined)}</Row>
              <Row label="Device">{profile.device}</Row>
              <Row label="Last sync">{rel(profile.lastSync)}</Row>
              <Row label="Sale invoices">{profile.sales}</Row>
              <Row label="Purchase bills">{profile.purchases}</Row>
              <Row label="Items / Parties">{profile.items} / {profile.parties}</Row>
              <Row label="Storage">{profile.storageMb} MB</Row>
            </>)}
          </Card>)}
      </div>
    </Two>
    <Listing title="History" rows={hist} cols={[
      { h: 'Title', r: (x) => x.title }, { h: 'Segment', r: (x) => x.segment }, { h: 'Sent', r: (x) => x.sent.toLocaleString('en-IN') },
      { h: 'Delivered', r: (x) => x.delivered }, { h: 'Opened', r: (x) => x.opened }]}
      m={(x) => ({ title: x.title, sub: `${x.segment} · ${x.sent.toLocaleString('en-IN')} sent\n${x.delivered} delivered · ${x.opened} opened` })} />
  </>)
}