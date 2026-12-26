import { api } from '../api'
import { Btn, Card, Chip, Listing, Loading, Status, useAct, useApi, useMobile } from '../components/ui'
import { fmtDM, fmtDMY } from '../lib'

export default function Compliance() {
  const m = useMobile()
  const act = useAct()
  const [pol, reloadP] = useApi(() => api.policies())
  const [exp, reloadE] = useApi(() => api.exports())
  if (!pol || !exp) return <Loading />
  const publish = (doc) => window.confirm(`Publish a new version of the ${doc}?`) && act(() => api.publishPolicy(doc), (v) => `Published ${v}. Update the policy link in the app and store listing if the URL changed.`, reloadP)
  const rows = [...pol.map((p) => ({ id: p.id, doc: p.doc, version: p.version, at: fmtDMY(p.at), accepted: p.accepted, kind: 'policy' })),
    { id: 'del', doc: 'Account deletion web page', version: 'Live', at: '01 Oct 2026', accepted: '-', kind: 'page' }]
  const open = () => window.open('/delete-account', '_blank', 'noreferrer')
  const download = (e) => e.status === 'READY' ? act(async () => true, 'Download started (mock).') : act(async () => true, 'Still preparing. Check again later.')
  return (<>
    <Listing title="Policy versions" rows={rows} cols={[
      { h: 'Document', r: (r) => r.doc }, { h: 'Version', r: (r) => r.version }, { h: 'Published', r: (r) => r.at }, { h: 'Accepted by', r: (r) => r.accepted },
      { h: 'Action', r: (r) => (r.kind === 'page' ? <Btn onClick={open}>Open</Btn> : <Btn onClick={() => publish(r.doc)}>Publish new</Btn>) }]}
      m={(r) => ({ title: r.doc, chip: <Chip k="ok">Live</Chip>, sub: r.kind === 'page' ? 'Public link for store listing' : `${r.version} · Published ${r.at}\nAccepted by ${r.accepted}` })} />
    {m && <div><Btn p className="mfull" onClick={() => { const d = window.prompt('Publish a new version of: Privacy policy or Terms of service?', 'Privacy policy'); if (d && /^(Privacy policy|Terms of service)$/.test(d)) publish(d) }}>Publish new version</Btn></div>}
    <Listing title="Data export requests" rows={exp} cols={[
      { h: 'Request', r: (e) => 'DX-' + e.id }, { h: 'Business', r: (e) => e.tenant }, { h: 'Requested', r: (e) => fmtDM(e.at) }, { h: 'Status', r: (e) => <Status s={e.status} /> },
      { h: 'Action', r: (e) => <Btn onClick={() => download(e)}>{e.status === 'READY' ? 'Download' : 'Check status'}</Btn> }]}
      m={(e) => ({ title: `DX-${e.id} · ${e.tenant}`, chip: <Status s={e.status} />, sub: `Data export · ${fmtDM(e.at)}` })} />
  </>)
}
