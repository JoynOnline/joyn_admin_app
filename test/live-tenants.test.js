import { describe, it, expect, vi, beforeEach } from 'vitest'
vi.mock('../src/api/http', () => ({ MOCK: false, http: vi.fn() }))
import { api } from '../src/api'
import { http } from '../src/api/http'

beforeEach(() => vi.resetAllMocks())
describe('tenant API adapter in live mode', () => {
  it('requests and returns server data, never mock data', async () => {
    const data = { data: [{ id: 'fixture-id', name: 'Live fixture' }], total: 1, page: 1, limit: 20, summary: { businesses: 1 } }
    http.mockResolvedValueOnce(data)
    const r = await api.businessList({ q: 'Live', status: 'Active', page: 1, limit: 20 })
    expect(http).toHaveBeenCalledWith('/admin/tenants', { query: { q: 'Live', status: 'active', page: 1, limit: 20 } })
    expect(r.rows).toEqual(data.data)
  })
  it('does not fall back to mock data after a server error', async () => {
    http.mockRejectedValueOnce(new Error('API offline'))
    await expect(api.businessList()).rejects.toThrow('API offline')
  })
  it('passes the TOTP login code and retains the admin token', async () => {
    http.mockResolvedValueOnce({ admin: { email: 'fixture@example.test' }, accessToken: 'fixture-token' })
    expect(await api.login('fixture@example.test', 'fixture-password', '111111')).toEqual({ email: 'fixture@example.test', token: 'fixture-token' })
    expect(http).toHaveBeenCalledWith('/admin/auth/login', { method: 'POST', body: { email: 'fixture@example.test', password: 'fixture-password', code: '111111' } })
  })
  it('does not allow business mutations in this release', async () => {
    await expect(api.blockToggle('fixture-id', true)).rejects.toThrow('read-only')
    await expect(api.resetDevice('fixture-id')).rejects.toThrow('read-only')
    expect(http).not.toHaveBeenCalled()
  })
})
