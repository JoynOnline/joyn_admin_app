import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { MOCK } from '../api'
import { Btn, Card, Field } from '../components/ui'
import { Brand } from '../components/Layout'

export default function Login() {
  const { admin, login } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState(MOCK ? 'admin@joyn.in' : '')
  const [pw, setPw] = useState('')
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const refs = useRef([])
  const video = useRef(null)
  // Respect reduced motion: show the first frame instead of playing the film.
  useEffect(() => {
    try { if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) video.current?.pause() } catch { /* ignore */ }
  }, [])
  if (admin) return <Navigate to="/" replace />
  const setDigit = (i, v) => {
    const d = v.replace(/\D/g, '').slice(-1)
    setCode((c) => c.map((x, j) => (j === i ? d : x)))
    if (d && i < 5) refs.current[i + 1].focus()
  }
  const submit = async (e) => {
    e.preventDefault()
    if (code.join('').length < 6) return setErr('Enter the 6-digit code.')
    setErr(''); setBusy(true)
    try { await login(email, pw, code.join('')); nav('/') } catch (x) { setErr(x.message); setBusy(false) }
  }
  return (
    <div className="auth">
      <section className="auth-art">
        <video ref={video} className="auth-video" src="/login.mp4" poster="/login-poster.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <Brand />
        <div className="auth-copy">
          <h2>Every business on Joyn, looked after from one place.</h2>
          <p>Support, sync health and compliance in one workspace. Invoices and party details stay private.</p>
        </div>
      </section>
      <div className="auth-form"><div className="auth-in">
        <form onSubmit={submit}>
          <Card className="login">
            <h2>Welcome back</h2>
            <p className="mute" style={{ margin: 0 }}>Sign in with your admin account</p>
            <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Field label="Password" type="password" placeholder="••••••••" value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="current-password" />
            <Field label="Two-factor code">
              <div className="otp">{code.map((d, i) => (
                <input key={i} ref={(el) => (refs.current[i] = el)} value={d} inputMode="numeric" aria-label={'Digit ' + (i + 1)}
                  onChange={(e) => setDigit(i, e.target.value)} onKeyDown={(e) => e.key === 'Backspace' && !d && i > 0 && refs.current[i - 1].focus()} />))}</div>
            </Field>
            {err && <div className="note" style={{ color: 'var(--er)' }} role="alert">{err}</div>}
            <Btn p full disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</Btn>
          </Card>
        </form>
        {MOCK && <div className="mock-hint">Mock mode: email <b>admin@joyn.in</b>, password <b>demo1234</b>, any 6 digits.</div>}
      </div></div>
    </div>
  )
}
