// Minimal client-side router (no extra dependency).
import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const RouterContext = createContext(null)

function scrollToHash(hash) {
  if (!hash) return window.scrollTo({ top: 0 })
  requestAnimationFrame(() => {
    document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
  })
}

export function Router({ children }) {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback((to) => {
    const url = new URL(to, window.location.origin)
    if (url.pathname + url.hash !== window.location.pathname + window.location.hash) {
      window.history.pushState({}, '', url.pathname + url.hash)
    }
    setPath(url.pathname)
    scrollToHash(url.hash)
  }, [])

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  )
}

export const useRouter = () => useContext(RouterContext)

export function Link({ to, onClick, className, activeClassName, children, ...rest }) {
  const { path, navigate } = useRouter()
  const isActive = activeClassName && new URL(to, window.location.origin).pathname === path

  const handleClick = (e) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    navigate(to)
  }

  return (
    <a
      href={to}
      onClick={handleClick}
      className={[className, isActive && activeClassName].filter(Boolean).join(' ') || undefined}
      {...rest}
    >
      {children}
    </a>
  )
}
