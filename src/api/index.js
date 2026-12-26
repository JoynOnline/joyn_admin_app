// The whole UI talks to the backend ONLY through this file.
// Login and the Businesses (tenants) screens call the real backend (see http.js).
// Every other screen still runs on the sample data in db.js until its endpoints exist.
// Set VITE_USE_MOCK=1 (or run the tests) to use the sample data everywhere.
import { db } from './db'
import { http, MOCK } from './http'

export { MOCK }

const wait = (v) => new Promise((r) => setTimeout(() => r(JSON.parse(JSON.stringify(v))), 120))
let actor = 'admin@joyn.in'
let nextId = 1000
const id = () => ++nextId
const log = (action, target) => db.audit.unshift({ id: id(), at: new Date().toISOString(), admin: actor, action, target, ip: '-' })
const tenant = (tid) => db.tenants.find((t) => t.id === tid)
const SEGMENT_SIZE = { 'All users': 1284, 'Active this week': 1050, 'Inactive 30+ days': 234 }
const find = (list, i) => list.find((x) => x.id === Number(i))

// ---- Businesses: one shape for the page, derived from the backend (or from the sample data in mock mode) ----
const MB = 1024 * 1024
// Old flat shape, still used by the Notifications page.
const flat = (b) => ({
  id: b.id, name: b.name, owner: (b.owner && b.owner.name) || '-', phone: b.phone || (b.owner && b.owner.phone) || '-', gst: b.gst || '-',
  joined: b.joined, status: b.status, lastSync: b.lastActive, invoices: b.counts.invoices, sales: b.counts.sales, purchases: b.counts.purchases,
  items: b.counts.items, parties: b.counts.parties, storageMb: b.backup ? Math.round((b.backup.bytes / MB) * 10) / 10 : 0,
  device: (b.backup && b.backup.lastDevice) || '-',
})
const fromMock = (t) => ({
  id: t.id, name: t.name, businessType: null, category: null, gst: t.gst === '-' ? null : t.gst, phone: t.phone, email: null, city: null, state: null,
  joined: t.joined, status: t.status, lastActive: t.lastSync,
  owner: { id: null, name: t.owner, phone: t.phone, email: null, verified: true, joined: t.joined, pushDevice: t.device !== '-' },
  counts: { sales: t.sales, purchases: t.purchases, invoices: t.invoices, items: t.items, parties: t.parties, team: 0, payments: 0, expenses: 0 },
  backup: { count: 0, bytes: t.storageMb * MB, lastAt: null, lastDevice: t.device === '-' ? null : t.device }, team: [],
})
const mockList = ({ q = '', status = 'All', page = 1, limit = 20 }) => {
  const want = String(status).replace('All status', 'All').toUpperCase()
  const all = db.tenants.filter((t) => (want === 'ALL' || t.status === want) && (!q || [t.name, t.owner, t.phone, t.gst].join(' ').toLowerCase().includes(q.toLowerCase())))
  const blocked = db.tenants.filter((t) => t.status === 'BLOCKED').length
  return wait({
    rows: all.slice((page - 1) * limit, page * limit).map(fromMock), total: all.length, page, limit,
    summary: { businesses: db.tenants.length, blocked, active: db.tenants.length - blocked, newThisWeek: 3, users: db.tenants.length },
  })
}
const liveList = async ({ q = '', status = 'All', page = 1, limit = 20 } = {}) => {
  const r = await http('/admin/tenants', { query: { q, status: String(status).replace('All status', 'All').toLowerCase(), page, limit } })
  if (!Array.isArray(r.data) || !r.summary || !Number.isInteger(r.total)) throw new Error('Invalid business list response.')
  return { rows: r.data, total: r.total, page: r.page, limit: r.limit, summary: r.summary }
}

export const api = {
  setActor: (email) => { actor = email },

  // POST /api/v1/admin/auth/login  (email + password + 6-digit authenticator code)
  async login(email, password, code) {
    if (MOCK) {
      const e = email.trim().toLowerCase()
      const a = db.admins.find((x) => (x.email === e || (x.aliases || []).includes(e)) && x.active)
      if (!a || password !== 'demo1234') throw new Error('Wrong email or password.')
      a.lastLogin = new Date().toISOString(); actor = a.email; log('Signed in', '-')
      return wait(a)
    }
    const r = await http('/admin/auth/login', { method: 'POST', body: { email: email.trim(), password, code } })
    if (!r.admin?.email || typeof r.accessToken !== 'string' || !r.accessToken) throw new Error('The API did not return an admin session.')
    actor = r.admin.email
    return { ...r.admin, token: r.accessToken }
  },

  async me() {
    if (MOCK) return JSON.parse(sessionStorage.getItem('joyn_admin') || 'null')
    const r = await http('/admin/me')
    if (!r.admin?.email) throw new Error('Invalid admin session.')
    return r.admin
  },

  // GET /api/stats/overview
  stats: () => wait({
    businesses: 1284, activeToday: 640, signups: [40, 55, 35, 70, 60, 85, 100],
    split: [['Active today', 640], ['Active this week', 410], ['Inactive 30+ days', 234]],
    syncFailures: db.sync.filter((s) => !s.resolved).length + 11,
    ticketsOpen: db.tickets.filter((t) => t.status === 'OPEN').length + 2,
    deletionPending: db.deletions.filter((d) => d.status === 'PENDING').length + 3,
    deletionDone: db.deletions.filter((d) => d.status === 'COMPLETED').length + 20,
  }),

  // GET /api/v1/admin/tenants?q=&status=&page=&limit=   -> { rows, total, page, limit, summary }
  businessList: (params) => (MOCK ? mockList(params || {}) : liveList(params)),
  // GET /api/v1/admin/tenants/:id   (counts only, never invoice contents)
  async business(i) {
    if (MOCK) return wait(fromMock(find(db.tenants, i)))
    const r = await http('/admin/tenants/' + encodeURIComponent(i))
    if (!r.data?.id || !r.data.owner || !r.data.counts) throw new Error('Invalid business detail response.')
    return r.data
  },
  // Same data in the old flat shape, used by the Notifications page.
  async tenants(params = {}) { const r = await (MOCK ? mockList({ ...params, limit: 50 }) : liveList({ ...params, limit: 50 })); return r.rows.map(flat) },
  async tenant(i) { return flat(await api.business(i)) },
  // PATCH /api/v1/admin/tenants/:id/block   { blocked: true | false }
  async blockToggle(i, blocked) {
    if (MOCK) { const t = find(db.tenants, i); t.status = t.status === 'BLOCKED' ? 'ACTIVE' : 'BLOCKED'; log(t.status === 'BLOCKED' ? 'Blocked business' : 'Unblocked business', t.name); return wait(t) }
    throw new Error('Business blocking is not enabled in this read-only integration.')
  },
  // POST /api/v1/admin/tenants/:id/reset-device
  async resetDevice(i) {
    if (MOCK) { const t = find(db.tenants, i); t.device = '-'; log('Reset device', t.name); return wait(t) }
    throw new Error('Device reset is not enabled in this read-only integration.')
  },

  // GET /api/sync/failures   POST /api/sync/:id/retry
  syncFailures: () => wait(db.sync.filter((s) => !s.resolved)),
  retrySync(i) { const s = find(db.sync, i); s.resolved = true; log('Retried sync', s.tenant); return wait(true) },

  // GET /api/notifications   POST /api/notifications/send
  notifications: () => wait(db.notifications),
  // userId set = send to that one business only (target size 1)
  sendNotification({ title, segment, userId }) { const sent = userId ? 1 : (SEGMENT_SIZE[segment] ?? 0)
    db.notifications.unshift({ id: id(), title, segment, userId: userId || null, sent, delivered: '-', opened: '-' }); log('Sent notification', userId ? `${title} -> ${segment}` : title); return wait(sent) },

  // GET /api/tickets   POST /api/tickets/:id/reply   PATCH /api/tickets/:id/solve
  tickets: () => wait(db.tickets),
  reply(i, text) { const t = find(db.tickets, i); t.thread.push({ me: true, text }); log('Replied to ticket', 'TK-' + t.id); return wait(t) },
  solve(i) { const t = find(db.tickets, i); t.status = 'SOLVED'; log('Marked ticket solved', 'TK-' + t.id); return wait(t) },

  // GET /api/deletion-requests   POST /api/deletion-requests/:id/approve|complete
  deletions: () => wait(db.deletions),
  approveDeletion(i) { const d = find(db.deletions, i); d.status = 'APPROVED'; log('Approved deletion request', 'DR-' + d.id); return wait(true) },
  completeDeletion(i) { const d = find(db.deletions, i); const t = d.tenantId && tenant(d.tenantId); d.status = 'COMPLETED'
    if (t) { t.name = 'Deleted business #' + t.id; t.phone = '-'; t.status = 'DELETED' }
    log('Completed deletion', 'DR-' + d.id); return wait(true) },
  // POST /api/public/delete-account   (public page, no login)
  publicDelete(phone) { const t = db.tenants.find((x) => x.phone.slice(-3) === phone.slice(-3)); if (t && !db.deletions.some((d) => d.tenantId === t.id && d.status === 'PENDING')) db.deletions.unshift({ id: id(), business: t.name, phone: t.phone, tenantId: t.id, source: 'WEB', at: new Date().toISOString(), status: 'PENDING' }); return wait(true) },

  // GET/PUT /api/demo-account   POST /api/demo-account/reset
  demo: () => wait(db.demo),
  saveDemo(d) { Object.assign(db.demo, d); log('Updated demo account', db.demo.business); return wait(db.demo) },
  resetDemo() { log('Reset demo account', db.demo.business); return wait(true) },

  // GET /api/compliance/policies   POST /api/compliance/policies   GET /api/compliance/exports
  policies: () => wait(db.policies),
  publishPolicy(doc) { const p = db.policies.find((x) => x.doc === doc); const [a, b] = p.version.slice(1).split('.').map(Number); p.version = `v${a}.${b + 1}`; p.at = new Date().toISOString(); p.accepted = '0%'; log('Published ' + doc, p.version); return wait(p.version) },
  exports: () => wait(db.exports),

  // GET/PUT /api/config
  config: () => wait(db.config),
  saveConfig(c) { Object.assign(db.config, c); log('Updated app config', 'version, maintenance, flags'); return wait(db.config) },

  // GET /api/audit-logs?action=&date=
  audit: ({ action = 'All actions', date = '' } = {}) => wait(db.audit
    .filter((l) => (action === 'All actions' || l.action === action) && (!date || l.at.slice(0, 10) === date || new Date(l.at).toLocaleDateString('en-CA') === date))),
}