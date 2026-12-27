import React, { useState, useEffect, useCallback } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'

const IconSun = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
)

const IconMoon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
)

const IconSearch = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
)

const IconCart = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
  </svg>
)

const Navbar = () => {
  const location  = useLocation()
  const navigate  = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showTop, setShowTop] = useState(false)

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('si-theme') || 'light'
  })

  const userId = localStorage.getItem('id')
  const isLoggedIn = !!userId

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const fetchCartCount = useCallback(async () => {
    const id = localStorage.getItem('id')
    if (!id) {
      setCartCount(0)
      return
    }
    try {
      const res = await axios.get(`/api/cart/${id}`)
      const items = res.data.data || []
      const total = items.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 1), 0)
      setCartCount(total)
    } catch {
      // ignore if user is admin or offline
    }
  }, [])

  useEffect(() => {
    fetchCartCount()
    window.addEventListener('eh-cart-updated', fetchCartCount)
    return () => window.removeEventListener('eh-cart-updated', fetchCartCount)
  }, [fetchCartCount, location.pathname])

  const handleToggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    document.documentElement.setAttribute('data-theme', next)
    localStorage.setItem('si-theme', next)
  }

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 30)
      setShowTop(window.scrollY > 420)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleQuickSearch = (e) => {
    e.preventDefault()
    const q = searchTerm.trim()
    setSearchOpen(false)
    if (q) {
      navigate(`/products?q=${encodeURIComponent(q)}`)
      setSearchTerm('')
    } else {
      navigate('/products')
    }
  }

  const links = [
    { to: '/',         label: 'Home' },
    { to: '/about',    label: 'About' },
    { to: '/products', label: 'Products' },
    { to: '/contact',  label: 'Contact Us' },
  ]

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <>
      <nav className={`si-navbar navbar navbar-expand-lg${scrolled ? ' scrolled' : ''}`}>
        <div className="container">

          {/* Brand */}
          <Link to="/" className="navbar-brand-wrap">
            <div className="brand-logo">EH</div>
            <div className="brand-name">Electronic Hub</div>
          </Link>

          {/* Mobile: search + theme + hamburger */}
          <div className="d-flex d-lg-none align-items-center gap-2">
            <button
              className="theme-toggle-btn"
              onClick={() => setSearchOpen(s => !s)}
              aria-label="Search components"
              style={{ padding: '0.4rem 0.6rem' }}
            >
              <IconSearch />
            </button>
            <button className="theme-toggle-btn" onClick={handleToggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>
            <button className="navbar-toggler" type="button"
              data-bs-toggle="collapse" data-bs-target="#siNavMenu"
              aria-controls="siNavMenu" aria-expanded="false" aria-label="Toggle navigation">
              <span className="navbar-toggler-icon" />
            </button>
          </div>

          {/* Collapsible menu */}
          <div className="collapse navbar-collapse" id="siNavMenu">
            <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-1">
              {links.map(({ to, label }) => (
                <li className="nav-item" key={to}>
                  <Link to={to} className={`nav-link${isActive(to) ? ' active' : ''}`}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Desktop action buttons */}
            <div className="nav-actions-group d-flex align-items-center gap-2">

              {/* Quick search toggle */}
              <button
                type="button"
                className="theme-toggle-btn d-none d-lg-flex"
                onClick={() => setSearchOpen(s => !s)}
                aria-label="Quick search"
                title="Search components"
                style={{ padding: '0.4rem 0.7rem' }}
              >
                <IconSearch />
              </button>

              {/* Theme toggle */}
              <button className="theme-toggle-btn d-none d-lg-flex" onClick={handleToggleTheme} aria-label="Toggle theme">
                {theme === 'dark' ? <IconSun /> : <IconMoon />}
                <span className="theme-toggle-label">{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>

              {/* Cart button with live badge */}
              <Link to="/user/dashboard/cart" className="nav-btn-cart">
                <IconCart />
                Cart
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>

              {isLoggedIn ? (
                <Link to="/user/dashboard" className="nav-btn-fill">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login"    className="nav-btn-outline">Login</Link>
                  <Link to="/register" className="nav-btn-fill">Register</Link>
                </>
              )}

            </div>
          </div>

        </div>

        {/* Slide-down Quick Search Bar */}
        {searchOpen && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: 'var(--bg-card)',
            borderBottom: '1px solid var(--border)',
            boxShadow: '0 10px 28px rgba(0,0,0,0.12)',
            padding: '0.75rem 0',
            zIndex: 999,
          }}>
            <div className="container">
              <form onSubmit={handleQuickSearch} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input
                  type="text"
                  autoFocus
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search Arduino, ESP32, Raspberry Pi, DHT22, OLED, servo…"
                  style={{
                    flex: 1,
                    background: 'var(--bg-primary)',
                    border: '1.5px solid var(--border)',
                    borderRadius: 10,
                    padding: '0.6rem 1rem',
                    fontSize: '0.9rem',
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                />
                <button type="submit" className="nav-btn-fill" style={{ padding: '0.6rem 1.25rem' }}>
                  Search
                </button>
                <button
                  type="button"
                  className="nav-btn-outline"
                  onClick={() => setSearchOpen(false)}
                  style={{ padding: '0.6rem 0.9rem' }}
                >
                  ✕
                </button>
              </form>
            </div>
          </div>
        )}
      </nav>

      {/* Floating Scroll-to-Top Button */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          title="Back to top"
          style={{
            position: 'fixed',
            bottom: 24,
            left: 24,
            zIndex: 1500,
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: '1.5px solid var(--border)',
            background: 'var(--bg-card)',
            color: 'var(--accent)',
            fontSize: '1.15rem',
            fontWeight: 700,
            boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ↑
        </button>
      )}
    </>
  )
}

export default Navbar
