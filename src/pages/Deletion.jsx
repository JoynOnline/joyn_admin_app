import { api } from '../api'
import { Btn, Card, Chip, Grid, Kpi, Listing, Loading, Row, Status, useAct, useApi, useMobile } from '../components/ui'
import { fmtDM } from '../lib'

const maskedPhone = (phone) => String(phone || '').replace(/^(\d{2})\d{5}(\d{3})$/, '$1•••••$2')

export default function Deletion() {
  const m = useMobile()
  const act = useAct()
  const [rows, reload] = useApi(() => api.deletions())
  const [s] = useApi(() => api.stats(), [rows])
  if (!rows || !s) return <Loading />
  const action = (r) => r.status === 'PENDING'
    ? <Btn p className="mfull" onClick={() => window.confirm(`Approve the deletion request ${'DR-' + r.id}?`) && act(() => api.approveDeletion(r.id), 'Approved. Press Delete data to finish.', reload)}>Review</Btn>
    : r.status === 'APPROVED'
      ? <Btn d className="mfull" onClick={() => window.confirm('Delete this business data? This cannot be undone.') && act(() => api.completeDeletion(r.id), 'Data deleted.', reload)}>Delete data</Btn>
      : <Btn className="mfull" onClick={() => act(async () => true, 'Deletion receipt (mock): data removed, invoice records kept for the legal period.')}>Receipt</Btn>
  return (<>
    <Grid kp>
      <Kpi label={m ? 'Pending' : 'Pending requests'} value={s.deletionPending} sub="Review" k="wa" />
      <Kpi label={m ? 'Done, 30 days' : 'Completed, last 30 days'} value={s.deletionDone} sub={m ? 'Completed' : 'Done'} />
      {!m && <Kpi label="Average time" value="2 days" sub="Per request" k="mute" />}
    </Grid>
    <Listing title="Requests" rows={rows} cols={[
      { h: 'Request', r: (r) => 'DR-' + r.id }, { h: 'Business', r: (r) => `${r.business}, ${maskedPhone(r.phone)}` }, { h: 'Source', r: (r) => <Chip>{r.source === 'WEB' ? 'Web' : 'App'}</Chip> },
      { h: 'Requested', r: (r) => fmtDM(r.at) }, { h: 'Status', r: (r) => <Status s={r.status} /> }, { h: 'Action', r: action }]}
      m={(r) => ({ title: 'DR-' + r.id, chip: <Status s={r.status} />, sub: `${r.business} · ${r.source === 'WEB' ? 'Web' : 'App'} · ${fmtDM(r.at)}`, action: action(r) })} />
    <Card title={m ? 'Retention policy' : 'Retention policy (shown to the user)'}>
      <Row label={m ? 'Account and profile' : 'Account and profile data'}>{m ? 'Deleted' : 'Deleted after approval'}</Row>
      <Row label={m ? 'Business data' : 'Sales, purchase, item and party data'}>{m ? 'Deleted' : 'Deleted with the account'}</Row>
      <Row label="GST invoice records">{m ? 'Legal period' : 'Kept for the legal period, stated in privacy policy'}</Row>
      {!m && <Row label="Audit logs">Kept for security</Row>}
    </Card>
  </>)
}
