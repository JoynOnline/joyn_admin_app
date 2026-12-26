import { Fragment, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, Navigate } from 'react-router-dom'
import { NAV } from '../lib'
import { useAuth } from '../auth'
import { Icon, useMobile } from './ui'

export const Brand = () => (
  <div className="logo" role="img" aria-label="Joyn admin"><img className="mark" src="/logo-mark.png" width="36" height="36" alt="" /><span className="word">Joyn<small>Admin</small></span></div>
)

export function Layout() {
  const { admin, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [custom, setCustom] = useState('')
  const mobile = useMobile()
  const loc = useLocation()
  useEffect(() => setCustom(''), [loc.pathname])
  if (!admin) return <Navigate to="/login" replace />
  const items = NAV
  const cur = NAV.find((n) => (n.to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(n.to)))
  const detail = loc.pathname.startsWith('/tenants/') || loc.pathname.startsWith('/users/')
  const title = custom || cur?.label || 'Joyn admin'
  const sub = loc.pathname.startsWith('/users/') ? 'User detail' : detail ? 'Business detail' : cur?.sub
  const bottom = ['dashboard', 'tenants', 'support', 'notifications'].map((k) => items.find((n) => n.key === k)).filter(Boolean)
  const links = () => {
    let last = ''
    return items.map((n) => {
      const head = n.group !== last
      last = n.group
      return (
        <Fragment key={n.key}>
          {head && <div className="grp">{n.group}</div>}
          <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => 'nav' + (isActive ? ' active' : '')} onClick={() => setOpen(false)}><Icon name={n.icon} /><span>{n.label}</span></NavLink>
        </Fragment>
      )
    })
  }
  const who = (
    <div className="who">
      <span className="avatar">{admin.name[0]}</span>
      <div className="who-t"><b>{admin.name}</b></div>
      <button className="out" aria-label="Sign out" title="Sign out" onClick={logout}><Icon name="out" /></button>
    </div>
  )
  return (
    <div className="app">
      <aside className="side"><Brand />{links()}{who}</aside>
      {open && <><div className="drawer-bg" onClick={() => setOpen(false)} /><aside className="drawer"><Brand />{links()}{who}</aside></>}
      <div className="main">
        <header className="top">
          {mobile && detail
            ? <Link to={loc.pathname.startsWith('/users/') ? '/users' : '/tenants'} className="ibtn back" aria-label="Back"><Icon name="back" /></Link>
            : <button className="ibtn burger" aria-label="Open menu" onClick={() => setOpen(true)}><Icon name="menu" /></button>}
          <div className="ttl"><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
        </header>
        <main className="content">
          <Outlet context={{ setTitle: setCustom }} />
        </main>
        <nav className="bottom" aria-label="Main">
          {bottom.map((n) => <NavLink key={n.key} to={n.to} end={n.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}><Icon name={n.icon} size={22} />{n.label === 'Dashboard' ? 'Home' : n.label}</NavLink>)}
          <button onClick={() => setOpen(true)}><Icon name="menu" size={22} />More</button>
        </nav>
      </div>
    </div>
  )
}
