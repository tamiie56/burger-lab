import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Signature from './components/Signature.jsx'
import Menu from './components/Menu.jsx'
import About from './components/About.jsx'
import Press from './components/Press.jsx'
import Location from './components/Location.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Signature />
        <Menu />
        <About />
        <Press />
        <Location />
      </main>
      <Footer />
    </>
  )
}
