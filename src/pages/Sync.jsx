import { api } from '../api'
import { Btn, Chip, Grid, Kpi, Listing, Loading, useAct, useApi, useMobile } from '../components/ui'
import { rel } from '../lib'

export default function Sync() {
  const m = useMobile()
  const act = useAct()
  const [rows, reload] = useApi(() => api.syncFailures())
  if (!rows) return <Loading />
  const retry = (f) => <Btn className="mfull" onClick={() => act(() => api.retrySync(f.id), 'Retry queued.', reload)}>Retry</Btn>
  return (<>
    <Grid kp>
      <Kpi label={m ? 'Success rate' : 'Sync success rate'} value="99.2%" sub="Last 24 hours" />
      <Kpi label={m ? 'Pending' : 'Pending queue'} value="38" sub="Normal" k="mute" />
      <Kpi label="Conflicts logged" value="6" sub="Review" k="wa" />
    </Grid>
    <Listing title="Failed pushes" rows={rows} empty="No open failures." cols={[
      { h: 'Business', r: (f) => f.tenant }, { h: 'Device', r: (f) => f.device }, { h: 'Error', r: (f) => f.error }, { h: 'Records', r: (f) => f.records },
      { h: 'Time', r: (f) => rel(f.at) }, { h: 'Action', r: retry }]}
      m={(f) => ({ title: f.tenant, chip: <Chip k="er">Failed</Chip>, sub: `${f.device} · ${f.error}\n${f.records} · ${rel(f.at)}`, action: retry(f) })} />
  </>)
}
