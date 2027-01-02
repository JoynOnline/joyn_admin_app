// Users pages: the live API adapter, and each page rendered with the sample data.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, cleanup, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../src/auth'
import { ToastProvider } from '../src/components/ui'
import App from '../src/App'
import { db } from '../src/api/db'

const mount = (path) => {
  sessionStorage.setItem('joyn_admin', JSON.stringify(db.admins[0]))
  return render(<MemoryRouter initialEntries={[path]}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></MemoryRouter>)
}
beforeEach(() => { sessionStorage.clear(); window.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }) })
afterEach(() => cleanup())

describe('users pages', () => {
  it('lists, searches and has no options the backend cannot answer', async () => {
    mount('/users')
    await screen.findByText('Claire Peterson')
    fireEvent.change(screen.getByLabelText('Search users'), { target: { value: 'claire' } })
    await waitFor(() => expect(screen.queryByText('Ava Jones')).toBeNull())
    expect(screen.getByText('Claire Peterson')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /^Filter/ }))
    for (const gone of ['Blocked', 'Apple']) expect(screen.queryByRole('button', { name: gone })).toBeNull()
  })
  it('overview shows counts and no money', async () => {
    mount('/users/523')
    await screen.findByText('Payment Out Records')
    await screen.findByText('Sharma Traders', { selector: 'p' })
    expect(document.body.textContent).not.toMatch(/₹|Financial|KYC|Demo records/)
  })
  it('businesses tab opens from the link and shows the details popup', async () => {
    mount('/users/523?tab=businesses')
    fireEvent.click((await screen.findAllByRole('button', { name: 'View' }))[0])
    await screen.findByText('Account verified')
    expect(screen.getByText('Cloud backup')).toBeTruthy()
  })
  it('activity tab filters by type', async () => {
    mount('/users/523?tab=activity')
    await screen.findByText('12 records')
    fireEvent.click(screen.getByRole('button', { name: /^Filter/ }))
    fireEvent.click(screen.getByRole('button', { name: /Payments/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Apply Filters' }))
    await screen.findByText('3 records')
  })
  it('authentication tab shows login records', async () => {
    mount('/users/523?tab=logins')
    await screen.findByText('3 records')
    fireEvent.click(screen.getAllByRole('button', { name: 'View Details' })[0])
    await screen.findByText('Network Information')
    expect(document.body.textContent).not.toMatch(/Session ID|Location/)
  })
  it('a user with no data gets empty states', async () => {
    mount('/users/992?tab=activity')
    await screen.findByText('No activities found')
  })
})

describe('users API adapter in live mode', () => {
  const http = vi.fn()
  let svc
  beforeEach(async () => {
    http.mockReset(); vi.resetModules()
    vi.doMock('../src/api/http', () => ({ MOCK: false, http }))
    svc = await import('../src/services/userService')
  })
  afterEach(() => vi.doUnmock('../src/api/http'))
  const all = { q: 'x', status: 'All', registeredDate: 'All', businesses: 'All', loginMethod: 'All', emailVerification: 'All', mobileVerification: 'All', lastActive: 'All', page: 2, limit: 8, sortBy: 'name', sortDir: 'asc' }

  it('translates the page filters into API parameters', async () => {
    http.mockResolvedValue({ data: [{ id: 'a' }], total: 1, summary: {} })
    const r = await svc.listUsers({ ...all, status: 'Inactive', businesses: 'No Business', loginMethod: 'Phone', emailVerification: 'Unverified', mobileVerification: 'Verified', lastActive: 'Never Active', registeredDate: 'Custom Range', registeredDateFrom: '2026-01-01', registeredDateTo: '2026-01-31' })
    expect(r.rows).toEqual([{ id: 'a' }])
    expect(http).toHaveBeenCalledWith('/admin/users', { query: { q: 'x', status: 'inactive', hasBusiness: 'false', loginMethod: 'phone', emailVerified: 'false', phoneVerified: 'true', lastActive: 'never', registeredFrom: '2026-01-01', registeredTo: '2026-01-31', sortBy: 'name', sortDir: 'asc', page: 2, limit: 8 } })
  })
  it('never falls back to sample data on an error', async () => {
    http.mockRejectedValue(new Error('API offline'))
    await expect(svc.listUsers(all)).rejects.toThrow('API offline')
    await expect(svc.getUser('1')).rejects.toThrow('API offline')
  })
  it('export collects every page', async () => {
    const load = vi.fn(async ({ page }) => ({ rows: page < 3 ? Array(100).fill(page) : Array(50).fill(page), total: 250 }))
    expect((await svc.fetchAll(load)).length).toBe(250)
    expect(load).toHaveBeenCalledTimes(3)
  })
})
