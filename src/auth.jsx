import { createContext, useContext, useEffect, useState } from 'react'
import { api, MOCK } from './api'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)
const KEY = 'joyn_admin'

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const a = JSON.parse(sessionStorage.getItem(KEY))
      if (MOCK && a) { api.setActor(a.email); return a }
      if (!a?.token) sessionStorage.removeItem(KEY)
    } catch { sessionStorage.removeItem(KEY) }
    return null
  })
  const [loading, setLoading] = useState(!MOCK)
  useEffect(() => {
    if (MOCK) return
    let active = true
    const restore = async () => {
      try {
        const stored = JSON.parse(sessionStorage.getItem(KEY))
        if (!stored?.token) return
        const verified = await api.me()
        if (!active) return
        const a = { ...verified, token: stored.token }
        sessionStorage.setItem(KEY, JSON.stringify(a))
        api.setActor(a.email)
        setAdmin(a)
      } catch {
        if (active) sessionStorage.removeItem(KEY)
      } finally {
        if (active) setLoading(false)
      }
    }
    restore()
    return () => { active = false }
  }, [])
  const login = async (email, password, code) => {
    const a = await api.login(email, password, code)
    sessionStorage.setItem(KEY, JSON.stringify(a))
    setAdmin(a)
  }
  const logout = () => { sessionStorage.removeItem(KEY); setAdmin(null) }
  if (loading) return <main role="status" style={{ padding: 32 }}>Verifying admin session…</main>
  return <Ctx.Provider value={{ admin, login, logout }}>{children}</Ctx.Provider>
}
