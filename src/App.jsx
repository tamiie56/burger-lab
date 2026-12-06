import { lazy, Suspense, useEffect } from 'react'
import { useRouter } from './router.jsx'
import { useCart } from './context/CartContext.jsx'
import Preloader from './components/Preloader.jsx'
import { useGlobalFx } from './hooks/useGlobalFx.js'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import { CheckIcon } from './components/Icons.jsx'
import Home from './pages/Home.jsx'
import MenuPage from './pages/MenuPage.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Checkout from './pages/Checkout.jsx'
import Track from './pages/Track.jsx'
import NotFound from './pages/NotFound.jsx'

// Admin panel is loaded only when /admin is opened, so it never slows down the public site
const Admin = lazy(() => import('./pages/Admin.jsx'))

const routes = {
  '/': Home,
  '/menu': MenuPage,
  '/about': About,
  '/contact': Contact,
  '/checkout': Checkout,
  '/track': Track,
}

export default function App() {
  const { path } = useRouter()
  const { toast } = useCart()
  useGlobalFx()
  const isAdmin = path === '/admin' || path.startsWith('/admin/')
  const Page = routes[path.replace(/\/+$/, '') || '/'] || NotFound

  useEffect(() => {
    if (path === '/') document.title = 'Burger Lab | Messy Burgers in Bashundhara, Dhaka'
  }, [path])

  if (isAdmin) {
    return (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    )
  }

  return (
    <>
      <Preloader />
      <Navbar />
      <main><Page key={path} /></main>
      <Footer />
      <CartDrawer />
      <div className={`toast ${toast ? 'is-visible' : ''}`} role="status" aria-live="polite">
        <CheckIcon width={18} height={18} /> {toast}
      </div>
    </>
  )
}
