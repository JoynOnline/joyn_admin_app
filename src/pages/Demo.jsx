import { useEffect, useState } from 'react'
import { api } from '../api'
import { Btn, Card, Field, Loading, Row, Toggle, Two, useAct, useApi, useMobile } from '../components/ui'

const NOTES = `1. Open the app and enter the demo phone number.
2. Enter the fixed OTP.
3. Sample sales, purchases, items and parties are already added.
4. All features, including reports, barcode and QR, are available.
5. Account deletion: Settings > Delete account.`

export default function Demo() {
  const m = useMobile()
  const act = useAct()
  const [d, reload] = useApi(() => api.demo())
  const [f, setF] = useState(null)
  useEffect(() => { if (d) setF(d) }, [d])
  if (!f) return <Loading />
  // Switches save at once. Text boxes save when you leave them. There is no Save button in the Figma design.
  const save = (patch) => { const n = { ...f, ...patch }; setF(n); act(() => api.saveDemo(n), 'Demo account saved.', reload) }
  const tog = (k, label) => <Row label={label}><Toggle on={f[k]} label={label} onChange={(v) => save({ [k]: v })} /></Row>
  const copy = () => navigator.clipboard?.writeText(NOTES).then(() => act(async () => true, 'Review notes copied.'), () => act(async () => true, 'Could not copy. Select the text and copy it.'))
  const reviewer = (
    <Card title="Reviewer account">
      <Field label="Demo business" value={f.business} onChange={(e) => setF({ ...f, business: e.target.value })} onBlur={() => save({})} />
      <Field label="Login phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} onBlur={() => save({})} />
      <Field label="Fixed OTP (this account only)" value={f.otp} onFocus={(e) => e.target.select()} onChange={(e) => setF({ ...f, otp: e.target.value })} onBlur={() => save({})} />
      {tog('sample', 'Sample data loaded')}{tog('fixedOtp', 'Fixed OTP active')}
      <div className="bar"><Btn p className="mfull" onClick={() => act(() => api.resetDemo(), 'Demo business reset.')}>Reset demo data</Btn><Btn className="mfull" onClick={copy}>Copy review notes</Btn></div>
    </Card>)
  return m ? reviewer : (
    <Two>{reviewer}
      <Card title="Review notes (paste in Play Console and App Store Connect)"><span style={{ whiteSpace: 'pre-line', color: 'var(--mute)' }}>{NOTES}</span></Card>
    </Two>)
}
