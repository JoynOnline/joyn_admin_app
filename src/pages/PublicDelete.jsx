import { useState } from 'react'
import { api } from '../api'
import { Btn, Card, Field } from '../components/ui'

// Public page: put this URL in the Play Console Data safety form and inside the app.
export default function PublicDelete() {
  const [phone, setPhone] = useState('')
  const [done, setDone] = useState(false)
  const submit = async (e) => { e.preventDefault(); await api.publicDelete(phone); setDone(true) }
  return (
    <div className="center"><Card className="login" title="">
      <h2>Delete your Joyn account</h2>
      {done ? <p>If this number has a Joyn account, we have received your request. We will review it and delete your data. Records we must keep by law are retained for the legal period stated in our privacy policy.</p> : (
        <form onSubmit={submit} className="bar" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <p className="mute" style={{ margin: 0 }}>Enter the phone number you use to sign in to Joyn.</p>
          <Field label="Phone number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={10} minLength={10} required />
          <Btn d full>Request deletion</Btn>
        </form>)}
    </Card></div>
  )
}
