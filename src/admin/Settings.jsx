import { useEffect, useState } from 'react'
import { admin } from '../lib/backend.js'
import { resetSettingsCache } from '../hooks/useSettings.js'
import { Icon } from './icons.jsx'
import { ErrorNote, Loading, PageHead, Toggle, useUi } from './ui.jsx'

export default function Settings({ email }) {
  const { toast } = useUi()
  const [saved, setSaved] = useState(null)
  const [f, setF] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    admin('settings.get')
      .then((m) => {
        const v = {
          delivery_fee: m.delivery_fee ?? '60',
          whatsapp: m.whatsapp ?? '',
          accepting_orders: m.accepting_orders !== 'false',
        }
        setSaved(v)
        setF(v)
      })
      .catch((e) => setError(e.message))
  }, [])

  const dirty = f && saved && JSON.stringify(f) !== JSON.stringify(saved)
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await admin('settings.save', { values: f })
      resetSettingsCache()
      setSaved(f)
      toast('Settings saved')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHead title="Settings" sub="Shop-wide options. They apply to the website straight away." />
      <ErrorNote>{error}</ErrorNote>
      {!f ? (
        <Loading rows={3} />
      ) : (
        <form className="a-settings" onSubmit={save}>
          <section className={`a-card a-setting ${f.accepting_orders ? '' : 'is-off'}`}>
            <div className="a-setting__head">
              <div className="a-setting__ico"><Icon name="bag" /></div>
              <div>
                <h3>Online ordering</h3>
                <p>{f.accepting_orders ? 'Customers can place orders on the website.' : 'Ordering is paused. Customers see a message asking them to call.'}</p>
              </div>
              <Toggle checked={f.accepting_orders} onChange={(v) => set('accepting_orders', v)} label="Accepting online orders" />
            </div>
          </section>

          <section className="a-card a-setting">
            <div className="a-setting__head">
              <div className="a-setting__ico"><Icon name="bike" /></div>
              <div>
                <h3>Delivery</h3>
                <p>Charged on delivery orders. Pickup is always free.</p>
              </div>
            </div>
            <label className="a-field">
              <span>Delivery fee</span>
              <div className="a-price-in a-price-in--wide">
                <span>Tk</span>
                <input type="number" min="0" value={f.delivery_fee} onChange={(e) => set('delivery_fee', e.target.value)} />
              </div>
            </label>
          </section>

          <section className="a-card a-setting">
            <div className="a-setting__head">
              <div className="a-setting__ico"><Icon name="whatsapp" /></div>
              <div>
                <h3>WhatsApp number</h3>
                <p>Used by the contact form on the website. Include the country code.</p>
              </div>
            </div>
            <label className="a-field">
              <span>Number</span>
              <input value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="8801704040370" />
            </label>
          </section>

          <section className="a-card a-setting">
            <div className="a-setting__head">
              <div className="a-setting__ico"><Icon name="user" /></div>
              <div>
                <h3>Admin account</h3>
                <p>Signed in as <b>{email}</b>. To change the email or password, update ADMIN_EMAIL and ADMIN_PASSWORD in Vercel and redeploy.</p>
              </div>
            </div>
          </section>

          <div className={`a-savebar ${dirty ? 'is-show' : ''}`}>
            <span>You have unsaved changes</span>
            <div>
              <button type="button" className="a-btn" onClick={() => setF(saved)}>Discard</button>
              <button className="a-btn a-btn--primary" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button>
            </div>
          </div>
        </form>
      )}
    </>
  )
}
