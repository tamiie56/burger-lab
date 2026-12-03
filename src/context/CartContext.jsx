import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const CartContext = createContext(null)
const STORAGE_KEY = 'burgerlab-cart'

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  } catch {
    return []
  }
}

// A cart line is unique per item + chosen add-ons
const lineKey = (id, addons) => `${id}|${addons.map((a) => a.id).sort().join(',')}`

export function CartProvider({ children }) {
  const [lines, setLines] = useState(load)
  const [isOpen, setOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef()

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      /* storage unavailable */
    }
  }, [lines])

  const showToast = useCallback((msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2500)
  }, [])

  const add = useCallback((item, qty = 1, addons = []) => {
    const key = lineKey(item.id, addons)
    const unit = item.price + addons.reduce((s, a) => s + a.price, 0)
    setLines((prev) => {
      const found = prev.find((l) => l.key === key)
      if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
      return [...prev, { key, id: item.id, name: item.name, image: item.image, unit, addons, qty }]
    })
    showToast(`${item.name} added to your order`)
  }, [showToast])

  const setQty = useCallback((key, qty) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l))
    )
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const value = useMemo(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0)
    const subtotal = lines.reduce((s, l) => s + l.qty * l.unit, 0)
    return { lines, count, subtotal, add, setQty, clear, isOpen, setOpen, toast }
  }, [lines, add, setQty, clear, isOpen, toast])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
