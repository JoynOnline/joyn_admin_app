import { Navigate, Route, Routes } from 'react-router-dom'
import { MOCK } from './api'
import { Layout } from './components/Layout'
import Login from './pages/Login'
import PublicDelete from './pages/PublicDelete'
import Dashboard from './pages/Dashboard'
import { Tenants, TenantDetail } from './pages/Tenants'
import Sync from './pages/Sync'
import Notifications from './pages/Notifications'
import Support from './pages/Support'
import Deletion from './pages/Deletion'
import Config from './pages/Config'
import Demo from './pages/Demo'
import Compliance from './pages/Compliance'
import Audit from './pages/Audit'
import UsersPage from './pages/users/UsersPage'
import UserDetailsPage from './pages/users/UserDetailsPage'

function NotConnected() { return <section className="card"><h2>Not connected yet</h2><p>This module is not enabled for production. No demo data or actions are available here.</p></section> }

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/delete-account" element={MOCK ? <PublicDelete /> : <NotConnected />} />
      <Route element={<Layout />}>
        <Route index element={MOCK ? <Dashboard /> : <Navigate to="/tenants" replace />} />
        <Route path="tenants" element={<Tenants />} />
        <Route path="tenants/:id" element={<TenantDetail />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="users/:userId" element={<UserDetailsPage />} />
        <Route path="sync" element={MOCK ? <Sync /> : <NotConnected />} />
        <Route path="notifications" element={MOCK ? <Notifications /> : <NotConnected />} />
        <Route path="support" element={MOCK ? <Support /> : <NotConnected />} />
        <Route path="deletion" element={MOCK ? <Deletion /> : <NotConnected />} />
        <Route path="config" element={MOCK ? <Config /> : <NotConnected />} />
        <Route path="demo" element={MOCK ? <Demo /> : <NotConnected />} />
        <Route path="compliance" element={MOCK ? <Compliance /> : <NotConnected />} />
        <Route path="audit" element={MOCK ? <Audit /> : <NotConnected />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
