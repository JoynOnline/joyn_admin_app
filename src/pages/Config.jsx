import { useEffect, useState } from 'react'
import { api } from '../api'
import { Btn, Card, Field, Loading, Row, Toggle, Two, useAct, useApi } from '../components/ui'

const FLAGS = [['barcode', 'Barcode and QR generator'], ['whatsapp', 'WhatsApp invoice sharing'], ['multiUser', 'Multi-user access'], ['newReports', 'New reports (beta)']]

export default function Config() {
  const act = useAct()
  const [c, reload] = useApi(() => api.config())
  const [f, setF] = useState(null)
  useEffect(() => { if (c) setF(c) }, [c])
  if (!f) return <Loading />
  return (<>
    <Two>
      <Card title="App version">
        <Field label="Latest version" value={f.latest} onChange={(e) => setF({ ...f, latest: e.target.value })} />
        <Field label="Minimum supported version" value={f.min} onChange={(e) => setF({ ...f, min: e.target.value })} />
        <Row label="Force update below minimum"><Toggle on={f.forceUpdate} label="Force update" onChange={(v) => setF({ ...f, forceUpdate: v })} /></Row>
      </Card>
      <Card title="Maintenance">
        <Row label="Maintenance mode"><Toggle on={f.maintenance} label="Maintenance mode" onChange={(v) => setF({ ...f, maintenance: v })} /></Row>
        <Field label="Message shown in app" value={f.maintenanceMsg} onChange={(e) => setF({ ...f, maintenanceMsg: e.target.value })} />
      </Card>
    </Two>
    <Card title="Feature flags">{FLAGS.map(([k, l]) => <Row key={k} label={l}><Toggle on={f.flags[k]} label={l} onChange={(v) => setF({ ...f, flags: { ...f.flags, [k]: v } })} /></Row>)}</Card>
    <div><Btn p className="mfull" onClick={() => act(() => api.saveConfig(f), 'Saved. The mobile API will read these values.', reload)}>Save changes</Btn></div>
  </>)
}
