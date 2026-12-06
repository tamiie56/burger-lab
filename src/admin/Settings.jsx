import { useEffect, useState } from 'react'
import { admin } from '../lib/backend.js'
import { resetSettingsCache } from '../hooks/useSettings.js'

export default function Settings() {
  const [f, setF] = useState(null)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    admin('settings.get')
      .then((m) => {
        setF({
          delivery_fee: m.delivery_fee ?? '60',
          whatsapp: m.whatsapp ?? '',
          accepting_orders: m.accepting_orders !== 'false',
        })
      })
      .catch((e) => setError(e.message))
  }, [])

  const save = async (e) => {
    e.preventDefault()
    setMsg('')
    setError('')
    try {
      await admin('settings.save', { values: { delivery_fee: f.delivery_fee, whatsapp: f.whatsapp, accepting_orders: f.accepting_orders } })
      resetSettingsCache()
      setMsg('Saved')
    } catch (err) {
      setError(err.message)
    }
  }

  if (!f) return error ? <p className="adm-error">{error}</p> : <p>Loading...</p>
  return (
    <>
      <h2 className="adm-h">Settings</h2>
      <form className="adm-card adm-form" onSubmit={save}>
        <label>Delivery fee (Tk)
          <input type="number" min="0" value={f.delivery_fee} onChange={(e) => setF({ ...f, delivery_fee: e.target.value })} />
        </label>
        <label>WhatsApp number (with country code, e.g. 8801704040370)
          <input value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} />
        </label>
        <label className="adm-check">
          <input type="checkbox" checked={f.accepting_orders} onChange={(e) => setF({ ...f, accepting_orders: e.target.checked })} />
          Accepting online orders
        </label>
        {error && <p className="adm-error">{error}</p>}
        {msg && <p className="adm-ok">{msg}</p>}
        <button className="adm-btn adm-btn--primary">Save settings</button>
      </form>
    </>
  )
}
