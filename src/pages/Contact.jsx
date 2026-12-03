import { useEffect, useState } from 'react'
import Location from '../components/Location.jsx'
import { info } from '../data/info.js'
import { FacebookIcon, PhoneIcon, PinIcon } from '../components/Icons.jsx'

export default function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    document.title = 'Contact | Burger Lab'
  }, [])

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (!form.name.trim()) err.name = 'Please enter your name'
    if (!form.message.trim()) err.message = 'Please write a message'
    setErrors(err)
    if (Object.keys(err).length) return
    const text = `Hi Burger Lab, I'm ${form.name}${form.phone ? ` (${form.phone})` : ''}.\n\n${form.message}`
    window.open(`https://wa.me/${info.whatsapp}?text=${encodeURIComponent(text)}`, '_blank')
  }

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Get in touch</span>
          <h1>Contact us</h1>
          <p className="lead">Questions, bulk orders or feedback — we'd love to hear from you.</p>
        </div>
      </header>

      <section className="section section--tight">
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
            <button className="btn btn--primary btn--block">Send via WhatsApp</button>
          </form>
        </div>
      </section>

      <Location />
    </>
  )
}
