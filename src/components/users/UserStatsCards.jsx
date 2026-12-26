import { Grid, Kpi } from '../ui'

const n = (value) => Number(value || 0).toLocaleString('en-IN')

export default function UserStatsCards({ summary }) {
  if (!summary) return null
  return <Grid kp>
    <Kpi icon="users" label="Total Users" value={n(summary.total)} sub="All registered accounts" k="mute" />
    <Kpi icon="shield" label="Active Users" value={n(summary.active)} sub="Currently active accounts" />
    <Kpi icon="grid" label="New Users" value={n(summary.newUsers)} sub="Registered in the last 30 days" k="mute" />
  </Grid>
}
