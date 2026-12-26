// Real calls to the Joyn backend. The API address comes from VITE_API_URL (see .env.example).
// The login token is kept in sessionStorage next to the admin (joyn_admin) and sent as a Bearer header.

export const API_URL = (import.meta.env.VITE_API_URL || 'https://api.joynonline.in/api/v1').replace(/\/+$/, '')

// Mock mode keeps the sample data from db.js. Used by the tests, or when VITE_USE_MOCK=1 is set.
export const MOCK = import.meta.env.MODE === 'test' || (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === '1')

const KEY = 'joyn_admin'
const token = () => { try { return JSON.parse(sessionStorage.getItem(KEY))?.token || '' } catch { return '' } }

export async function http(path, { method = 'GET', body, query } = {}) {
  const qs = query
    ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [k, String(v)]))
    : ''
  const t = path === '/admin/auth/login' ? '' : token()
  let res
  try {
    res = await fetch(API_URL + path + (qs === '?' ? '' : qs), {
      method,
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(t ? { Authorization: 'Bearer ' + t } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. Check your internet connection and try again.')
  }
  let data = null
  try { data = await res.json() } catch { /* not JSON */ }

  // A signed-in admin whose token has expired is sent back to the sign-in page.
  if (res.status === 401 && t) {
    sessionStorage.removeItem(KEY)
    window.location.assign('/login')
    throw new Error('Session expired. Please sign in again.')
  }
  if (res.status === 429) throw new Error('Too many attempts. Please wait a minute and try again.')
  if (!res.ok || (data && data.success === false)) throw new Error((data && data.message) || `Something went wrong (${res.status}).`)
  if (!data || typeof data !== 'object') throw new Error('The API returned an invalid response.')
  return data
}
