import { useEffect, useRef, useState } from 'react'
import Location from '../components/Location.jsx'
import PageHero from '../components/PageHero.jsx'
import { info, photos } from '../data/info.js'
import { saveMessage } from '../lib/api.js'
import { FacebookIcon, PhoneIcon, PinIcon } from '../components/Icons.jsx'

export default function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [failed, setFailed] = useState('')
  const busy = useRef(false)

  useEffect(() => {
    document.title = 'Contact | Burger Lab'
  }, [])

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (busy.current) return
    const err = {}
    if (!form.name.trim()) err.name = 'Please enter your name'
    if (!form.message.trim()) err.message = 'Please write a message'
    setErrors(err)
    setFailed('')
    if (Object.keys(err).length) return
    busy.current = true
    setStatus('sending')
    try {
      await saveMessage(form)
      setForm({ name: '', phone: '', message: '' })
      setStatus('sent')
    } catch (ex) {
      setStatus('idle')
      setFailed(ex.message || 'Could not send your message. Please try again or call us.')
    } finally {
      busy.current = false
    }
  }

  return (
    <>
      <PageHero bg={photos.heroes.contact} eyebrow="Get in touch" title="Contact us">
        Questions, bulk orders or feedback — we'd love to hear from you.
      </PageHero>

      <section className="section">
        <div className="container contact">
          <div className="contact__cards">
            <a href={info.phoneHref} className="ccard">
              <PhoneIcon /><div><span>Phone</span><strong>{info.phone}</strong></div>
            </a>
            <a href={info.mapLink} target="_blank" rel="noreferrer" className="ccard">
              <PinIcon /><div><span>Address</span><strong>{info.address}</strong></div>
            </a>
            <a href={info.facebook} target="_blank" rel="noreferrer" className="ccard">
              <FacebookIcon /><div><span>Facebook</span><strong>fb.com/Burgerlabbd</strong></div>
            </a>
          </div>

          {status === 'sent' ? (
            <div className="form card" role="status">
              <h2>Message sent</h2>
              <p>Thanks for reaching out. We have received your message and will get back to you soon.</p>
              <button type="button" className="btn btn--char btn--block btn--lg" onClick={() => setStatus('idle')}>Send another message</button>
            </div>
          ) : (
          <form className="form card" onSubmit={submit} noValidate>
            <h2>Send a message</h2>
            <div className="field">
              <label htmlFor="c-name">Name</label>
              <input id="c-name" name="name" value={form.name} onChange={update} />
              {errors.name && <span className="error">{errors.name}</span>}
            </div>
            <div className="field">
              <label htmlFor="c-phone">Phone <span className="muted">(optional)</span></label>
              <input id="c-phone" name="phone" type="tel" value={form.phone} onChange={update} />
            </div>
            <div className="field">
              <label htmlFor="c-msg">Message</label>
              <textarea id="c-msg" name="message" rows="5" value={form.message} onChange={update} />
              {errors.message && <span className="error">{errors.message}</span>}
            </div>
            {failed && <p className="error" role="alert">{failed}</p>}
            <button className="btn btn--char btn--block btn--lg" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
          </form>
          )}
        </div>
      </section>

      <Location />
    </>
  )
}
