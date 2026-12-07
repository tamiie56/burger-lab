import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Icon } from './icons.jsx'

const Ctx = createContext(null)
export const useUi = () => useContext(Ctx)

// ---- toasts + confirm dialog ------------------------------------------------
export function UiProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [dialog, setDialog] = useState(null)
  const seq = useRef(0)

  const toast = useCallback((message, type = 'ok') => {
    const k = ++seq.current
    setToasts((t) => [...t, { k, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.k !== k)), 3600)
  }, [])

  const confirm = useCallback((opts) => new Promise((resolve) => setDialog({ ...opts, resolve })), [])
  const answer = (v) => {
    dialog.resolve(v)
    setDialog(null)
  }

  useEffect(() => {
    if (!dialog) return
    const onKey = (e) => e.key === 'Escape' && answer(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}
      <div className="a-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.k} className={`a-toast a-toast--${t.type}`}>
            <Icon name={t.type === 'error' ? 'x' : 'check'} size={16} />
            {t.message}
          </div>
        ))}
      </div>
      {dialog && (
        <div className="a-overlay a-overlay--center" onMouseDown={(e) => e.target === e.currentTarget && answer(false)}>
          <div className="a-dialog" role="alertdialog" aria-modal="true">
            <h3>{dialog.title}</h3>
            {dialog.message && <p>{dialog.message}</p>}
            <div className="a-dialog__actions">
              <button className="a-btn" onClick={() => answer(false)}>Cancel</button>
              <button className={`a-btn ${dialog.danger ? 'a-btn--danger-solid' : 'a-btn--primary'}`} onClick={() => answer(true)}>
                {dialog.confirmLabel || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  )
}

// ---- side drawer ------------------------------------------------------------
export function Drawer({ open, onClose, title, subtitle, children, footer, width = 520 }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="a-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="a-drawer" style={{ '--w': `${width}px` }} role="dialog" aria-modal="true">
        <header className="a-drawer__head">
          <div>
            <h2>{title}</h2>
            {subtitle && <div className="a-drawer__sub">{subtitle}</div>}
          </div>
          <button className="a-icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </header>
        <div className="a-drawer__body">{children}</div>
        {footer && <footer className="a-drawer__foot">{footer}</footer>}
      </aside>
    </div>
  )
}

// ---- small pieces -----------------------------------------------------------
export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={`a-switch ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <i />
    </button>
  )
}

export const STATUS_LABEL = {
  new: 'New',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export function StatusBadge({ status }) {
  return <span className={`a-badge a-badge--${status}`}>{STATUS_LABEL[status] || status}</span>
}

export function Empty({ icon = 'search', title, children }) {
  return (
    <div className="a-empty">
      <div className="a-empty__ico"><Icon name={icon} size={26} /></div>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  )
}

export function Loading({ rows = 4 }) {
  return (
    <div className="a-skel-list" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="a-skel" />)}
    </div>
  )
}

export function PageHead({ title, sub, children }) {
  return (
    <div className="a-pagehead">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="a-pagehead__actions">{children}</div>}
    </div>
  )
}

export function ErrorNote({ children }) {
  return children ? <div className="a-alert">{children}</div> : null
}

// ---- helpers ----------------------------------------------------------------
export function ago(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  return `${Math.floor(s / 86400)} d ago`
}

export const fullDate = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?'

// Bangladesh number -> digits for wa.me links
export const waNumber = (phone = '') => {
  const d = String(phone).replace(/\D/g, '')
  return d.startsWith('880') ? d : d.startsWith('0') ? `88${d}` : d
}
