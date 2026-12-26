// Checks the text each page renders (desktop and phone) after the redesign and the removal of plans, coupons and subscriptions.
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../src/auth'
import { ToastProvider } from '../src/components/ui'
import App from '../src/App'
import { db } from '../src/api/db'

const norm = (s) => s.replace(/\s+/g, ' ').trim()
const snapshot = () => {
  const vals = [...document.body.querySelectorAll('input,textarea,select')].map((e) => [e.value, e.placeholder, e.tagName === 'SELECT' ? [...e.options].map((o) => o.text).join(' ') : ''].join(' ')).join(' ')
  return norm(document.body.textContent + ' ' + vals)
}
const mount = (path, signedIn = true) => {
  if (signedIn) sessionStorage.setItem('joyn_admin', JSON.stringify(db.admins[0]))
  return render(<MemoryRouter initialEntries={[path]}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></MemoryRouter>)
}
const stubMobile = (on) => { window.matchMedia = (q) => ({ matches: on, media: q, addEventListener() {}, removeEventListener() {} }) }
beforeEach(() => { cleanup(); sessionStorage.clear(); stubMobile(false) })
afterEach(() => cleanup())
const settle = async () => { await waitFor(() => expect(screen.queryByText('Loading...')).toBeNull(), { timeout: 3000 }); await new Promise((r) => setTimeout(r, 450)) }

const D = {
  '/': ['Total businesses', '1,284', '+38 this week', 'New signups, last 7 days', 'Active today', '640', 'Sync failures (24h)', '14', 'Open support tickets', 'Deletion requests', 'Business activity', 'Active this week', 'Inactive 30+ days', 'Needs attention', '14 sync failures in 24 hours', '4 support tickets open over 24 hours', '5 deletion requests waiting for review', 'How your network of businesses is doing today.'],
  '/tenants': ['Search business, owner, email, phone or GST', 'All', 'Active', 'Blocked', 'Export CSV', 'All businesses', 'Business', 'Phone', 'Last active', 'Invoices', 'Status', 'Sharma Traders', 'Rakesh Sharma', '842', 'Gupta Electronics', 'Verma Fabrics', 'Detail: Sharma Traders', 'Owner', 'GST number', 'Joined', 'Usage', 'Sale invoices', 'Reset device', 'Block', 'Invoice and party details stay hidden from admins. Only counts are shown.'],
  '/sync': ['Sync success rate', '99.2%', 'Pending queue', 'Conflicts logged', 'Failed pushes', 'Verma Fabrics', 'Redmi Note 11', 'Invalid payload', 'Retry'],
  '/notifications': ['New notification', 'Version 2.3.2 is live', 'Update now for faster invoice sharing and bug fixes.', 'All users', 'Active this week', 'Inactive 30+ days', 'Send notification', 'Preview', 'Joyn · now', 'History', 'We miss you', '1,284', '234'],
  '/support': ['Tickets', 'Invoice PDF not opening', 'Sharma Traders', 'Open', 'OTP not received', 'Solved', 'Reply', 'Send reply', 'Mark solved'],
  '/config': ['App version', 'Latest version', '2.3.2', 'Maintenance', 'Feature flags', 'Barcode and QR generator', 'Multi-user access', 'Save changes'],
  '/audit': ['All actions', 'Pick a date', 'Activity', 'Time', 'Action', 'Target', 'IP', 'Blocked business', 'Verma Fabrics', 'Replied to ticket', 'Updated feature flag', 'Reset device', 'Gupta Electronics'],
  '/deletion': ['Pending requests', 'Completed, last 30 days', 'Requests', 'DR-112', 'Rana Medical, 97•••••902', 'Retention policy (shown to the user)', 'GST invoice records'],
  '/demo': ['Reviewer account', 'Joyn Demo Traders', 'Sample data loaded', 'Fixed OTP active', 'Reset demo data', 'Copy review notes', '4. All features, including reports, barcode and QR, are available.'],
  '/compliance': ['Policy versions', 'Privacy policy', 'v1.3', 'Terms of service', 'Account deletion web page', 'Data export requests', 'DX-31', 'Download'],
}
const M = {
  '/': ['Businesses', '1,284', '+38 this week', 'Active today', 'Open tickets', 'Business activity', 'Needs attention', '5 deletion requests'],
  '/tenants': ['Search business, owner, email, phone or GST', 'All', 'Active', 'Blocked', 'Sharma Traders', 'Rakesh Sharma', '842 invoices'],
  '/notifications': ['New notification', 'Version 2.3.2 is live', 'All users · 1,284 sent 97% delivered · 31% opened'],
  '/audit': ['All actions', 'Blocked business', 'Verma Fabrics 02 Oct, 6:40 PM · 103.•••.12'],
  '/demo': ['Reviewer account', 'Sample data loaded', 'Fixed OTP active'],
  '/tenants/1': ['Sharma Traders', 'Business', 'Owner', 'Joined', 'Usage', 'Sale invoices', 'Reset device', 'Block'],
}

describe('desktop pages', () => {
  for (const [path, list] of Object.entries(D)) it(path, async () => {
    mount(path); await settle()
    const s = snapshot()
    expect(list.filter((t) => !s.includes(norm(t)))).toEqual([])
  })
  it('login', async () => {
    mount('/login', false); await waitFor(() => screen.getByText('Welcome back'))
    const s = snapshot()
    expect(['Welcome back', 'Sign in with your admin account', 'Email', 'admin@joyn.in', 'Password', 'Two-factor code', 'Sign in'].filter((t) => !s.includes(t))).toEqual([])
    expect(['Marketing', 'Finance', 'Super admin'].filter((t) => s.includes(t))).toEqual([])
  })
  it('sidebar groups the pages', async () => {
    mount('/'); await settle()
    for (const g of ['Overview', 'Manage', 'Compliance', 'System']) expect(screen.getAllByText(g).length).toBeGreaterThan(0)
  })
})

describe('phone pages', () => {
  beforeEach(() => stubMobile(true))
  for (const [path, list] of Object.entries(M)) it(path, async () => {
    mount(path); await settle()
    const s = snapshot()
    expect(list.filter((t) => !s.includes(norm(t)))).toEqual([])
  })
})
