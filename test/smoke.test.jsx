import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor, cleanup, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../src/auth'
import { ToastProvider } from '../src/components/ui'
import App from '../src/App'
import { NAV } from '../src/lib'
import { db } from '../src/api/db'

const mount = (path) => {
  sessionStorage.setItem('joyn_admin', JSON.stringify(db.admins[0]))
  return render(<MemoryRouter initialEntries={[path]}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></MemoryRouter>)
}
beforeEach(() => { cleanup(); sessionStorage.clear() })

describe('every page renders', () => {
  for (const n of NAV) it(n.label, async () => {
    mount(n.to)
    await waitFor(() => expect(screen.getAllByText(n.label).length).toBeGreaterThan(0))
    await waitFor(() => expect(screen.queryByText('Loading...')).toBeNull(), { timeout: 2000 })
  })
})
it('business detail renders', async () => { mount('/tenants/1'); await waitFor(() => expect(screen.getByText('Usage')).toBeTruthy()) })
it('unauthenticated user is sent to login', async () => { render(<MemoryRouter initialEntries={['/tenants']}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></MemoryRouter>); await waitFor(() => expect(screen.getByText('Sign in with your admin account')).toBeTruthy()) })
it('login page plays the brand video', async () => {
  render(<MemoryRouter initialEntries={['/login']}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></MemoryRouter>)
  const v = document.querySelector('video.auth-video')
  expect(v).toBeTruthy(); expect(v.getAttribute('src')).toBe('/login.mp4'); expect(v.muted).toBe(true); expect(v.loop).toBe(true)
})
it('login with wrong password shows an error, right one signs in', async () => {
  render(<MemoryRouter initialEntries={['/login']}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></MemoryRouter>)
  const pw = document.querySelector('input[type=password]'); fireEvent.change(pw, { target: { value: 'nope' } })
  document.querySelectorAll('.otp input').forEach((el, i) => fireEvent.change(el, { target: { value: String(i + 1) } }))
  fireEvent.click(screen.getByText('Sign in', { selector: 'button' }))
  await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Wrong email'))
  fireEvent.change(pw, { target: { value: 'demo1234' } }); fireEvent.click(screen.getByText('Sign in', { selector: 'button' }))
  await waitFor(() => expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0))
})
it('block then unblock a business changes its status', async () => {
  window.confirm = () => true
  mount('/tenants/2')
  await waitFor(() => screen.getByText('Block'))
  fireEvent.click(screen.getByText('Block'))
  await waitFor(() => expect(screen.getByText('Unblock')).toBeTruthy())
  expect(db.audit[0].action).toBe('Blocked business')
})
describe('removed pages go back to the dashboard', () => {
  for (const path of ['/plans', '/subscriptions', '/payments', '/team']) it(path, async () => {
    mount(path)
    await waitFor(() => expect(screen.getByText('Business activity')).toBeTruthy())
  })
})
it('shows the admin as just "Admin"', async () => {
  mount('/')
  await waitFor(() => expect(screen.getAllByText('Admin').length).toBeGreaterThan(0))
  expect(document.body.textContent.toLowerCase().includes('piyush')).toBe(false)
})
