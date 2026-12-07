import { useState, useEffect } from 'react'
import { Camera, Sparkles, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react'

export default function Navbar({ onLaunchStudio, session }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { name: 'OVERVIEW', href: '#overview' },
    { name: 'GUIDELINES', href: '#guidelines' },
    { name: 'SHOWCASE', href: '#showcase' },
    { name: 'WORKFLOW', href: '#workflow' },
    { name: 'ABOUT TEAM', href: '#about' },
  ]

  const handleScrollTo = (e, href) => {
    e.preventDefault()
    setMobileMenuOpen(false)
    const target = document.querySelector(href)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <nav
      className={`fixed top-0 left-0 w-full h-20 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0d1116]/90 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/40'
          : 'bg-transparent border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
        {/* Logo */}
        <a
          href="#top"
          onClick={(e) => handleScrollTo(e, '#top')}
          className="flex items-center gap-3 group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#14181f] border border-[#00df8f]/30 flex items-center justify-center text-[#00df8f] group-hover:border-[#00df8f] group-hover:shadow-[0_0_15px_rgba(0,223,143,0.3)] transition-all">
            <Camera className="w-5 h-5" />
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight text-white">
            NIS STUDIO<span className="text-[#00df8f]">.</span>
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleScrollTo(e, link.href)}
              className="text-xs font-semibold tracking-widest text-gray-300 hover:text-[#00df8f] transition-colors relative py-1 group"
            >
              {link.name}
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#00df8f] transition-all duration-300 group-hover:w-full"></span>
            </a>
          ))}
        </div>

        {/* Action Button */}
        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={onLaunchStudio}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#14181f] hover:bg-[#1a202c] border border-white/15 hover:border-[#00df8f]/60 text-white font-medium text-xs tracking-wider uppercase transition-all duration-300 shadow-sm hover:shadow-[0_0_20px_rgba(0,223,143,0.25)] group"
          >
            <span>{session ? 'Enter Studio' : 'Launch Studio'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#00df8f] group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-gray-400 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0d1116]/95 backdrop-blur-xl border-b border-white/10 px-6 py-6 space-y-4">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleScrollTo(e, link.href)}
              className="block text-sm font-semibold tracking-widest text-gray-300 hover:text-[#00df8f] transition-colors py-2"
            >
              {link.name}
            </a>
          ))}
          <div className="pt-4 border-t border-white/10">
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                onLaunchStudio()
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-gradient-to-r from-[#00df8f] to-[#00b373] text-black font-bold text-xs tracking-wider uppercase"
            >
              <Sparkles className="w-4 h-4" />
              <span>{session ? 'Enter Studio' : 'Launch Studio'}</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
