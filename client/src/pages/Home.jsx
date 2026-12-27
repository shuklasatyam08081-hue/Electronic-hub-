import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import axios from 'axios'

/* ── Slider Data ── */
const SLIDES = [
  {
    eyebrow: 'India’s Trusted Electronics Store',
    title:   ['Power Your', 'Next ', 'Big Project'],
    accent:  'Next ',
    desc:    'Genuine Raspberry Pi, Arduino UNO, ESP32, sensors, displays, and robotics modules with full specs, GST pricing, and fast dispatch.',
    bg:      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1400&q=80',
    cta1:    'Shop Components',
    cta2:    'About Us',
  },
  {
    eyebrow: 'Single-Board Computers',
    title:   ['Raspberry Pi', 'Boards &', 'Accessories'],
    accent:  'Boards &',
    desc:    'Build AI edge devices, home servers, and IoT gateways with Raspberry Pi 4 Model B, Pi 3, and compatible modules.',
    bg:      'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=1400&q=80',
    cta1:    'Explore Boards',
    cta2:    'Learn More',
  },
  {
    eyebrow: 'Makers & Students Corner',
    title:   ['Arduino & ESP32', 'For Every', 'Maker'],
    accent:  'Every',
    desc:    'UNO R3 SMD, ESP32 Wi-Fi/BLE DevKit, DHT22, MQ-2, OLED displays, and servo motors — tested and ready to prototype.',
    bg:      'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=1400&q=80',
    cta1:    'Browse Catalog',
    cta2:    'Contact Support',
  },
]

const TRUST_FEATURES = [
  { icon: '⚡', title: '100% Tested Components', desc: 'Every board & sensor checked before dispatch' },
  { icon: '🚚', title: 'Free Delivery Over ₹999', desc: 'Fast tracked shipping across India' },
  { icon: '🧾', title: 'GST Invoice & Warranty', desc: '7-day easy replacement on defective units' },
  { icon: '💬', title: 'Maker Tech Support', desc: 'Datasheets, pinouts & project help' },
]

const TESTIMONIALS = [
  {
    text:     'Ordered an Arduino starter kit and received it within 24 hours in Noida. The quality is excellent and the components are well-labelled. Will definitely order again.',
    name:     'Arjun Sharma',
    role:     'Engineering Student, IIT Kanpur',
    initials: 'AS',
    stars:    5,
  },
  {
    text:     'Best place for Raspberry Pi components in India. The Raspberry Pi 4 kit came with everything I needed and the price is very competitive.',
    name:     'Priya Nair',
    role:     'IoT Developer, Bangalore',
    initials: 'PN',
    stars:    5,
  },
  {
    text:     'Great selection of ESP32 boards and sensors. I have been ordering from Electronic Hub for two years now and the customer support is always helpful.',
    name:     'Rahul Mehta',
    role:     'Hobbyist Maker',
    initials: 'RM',
    stars:    4,
  },
]

const getDiscountedPrice = (product) => {
  const price = Number(product.actualPrice) || 0
  const discount = Number(product.discount) || 0
  return Math.round(price - (price * discount) / 100)
}

const getCategoryImage = (pic) => {
  if (!pic) return ''
  if (pic.startsWith('http')) return pic
  return `/api/category/${encodeURIComponent(pic.replace(/\\/g, '/').split('/').pop())}`
}

const getProductImage = (img) => {
  if (!img) return ''
  if (img.startsWith('http')) return img
  return `/api/product/${encodeURIComponent(img.replace(/\\/g, '/').split('/').pop())}`
}

/* ════════════════════════════════════════════════════════
   Home
════════════════════════════════════════════════════════ */
const Home = () => {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [products,   setProducts]   = useState([])
  const [loading,    setLoading]    = useState(true)
  const [toast,      setToast]      = useState('')
  const [addingId,   setAddingId]   = useState(null)
  const [email,      setEmail]      = useState('')

  const observerRef = useRef(null)

  /* Scroll animation observer */
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.08 }
    )
    document.querySelectorAll('.fade-up').forEach(el => observerRef.current.observe(el))
    return () => observerRef.current?.disconnect()
  }, [categories, products, loading])

  /* Fetch from backend */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          axios.get('/api/category/home'),
          axios.get('/api/product/products'),
        ])
        setCategories(catRes.data.data || [])
        setProducts(prodRes.data.data  || [])
      } catch (err) {
        console.error('Fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2600)
  }

  const handleAddToCart = async (e, product) => {
    e.preventDefault()
    e.stopPropagation()
    const userId = localStorage.getItem('id')
    if (!userId) {
      navigate('/login')
      return
    }
    setAddingId(product._id)
    try {
      const res = await axios.post('/api/cart', {
        userId,
        productId: product._id,
      })
      showToast(`✓ ${product.name} — ${res.data.msg || 'Added to cart!'}`)
      window.dispatchEvent(new Event('eh-cart-updated'))
    } catch (err) {
      showToast('Could not add item to cart. Please try again.')
    } finally {
      setAddingId(null)
    }
  }

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    showToast('✓ Subscribed! You will receive latest component drops & deals.')
    setEmail('')
  }

  return (
    <>
      <div>
        <Navbar />
      </div>

      {/* Floating Cart Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 2000,
          background: '#1a1a2e', color: '#fff',
          borderLeft: '4px solid var(--accent)',
          borderRadius: 10, padding: '0.85rem 1.25rem',
          boxShadow: '0 12px 32px rgba(0,0,0,0.28)',
          fontSize: '0.88rem', fontWeight: 500, maxWidth: 360,
        }}>
          {toast}
        </div>
      )}

      {/* ════ HERO SLIDER ════ */}
      <section className="si-hero p-0 mt-0">
        <div
          id="heroCarousel"
          className="carousel slide carousel-fade"
          data-bs-ride="carousel"
          data-bs-interval="5000"
        >
          <div className="carousel-indicators">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                data-bs-target="#heroCarousel"
                data-bs-slide-to={i}
                className={i === 0 ? 'active' : ''}
              />
            ))}
          </div>

          <div className="carousel-inner">
            {SLIDES.map((slide, i) => (
              <div className={`carousel-item${i === 0 ? ' active' : ''}`} key={i}>
                <div className="hero-slide">
                  <div className="hero-slide-bg" style={{ backgroundImage: `url(${slide.bg})` }} />
                  <div className="hero-overlay" />
                  <div className="container">
                    <div className="hero-content">
                      <span className="hero-eyebrow">{slide.eyebrow}</span>
                      <h1 className="hero-title">
                        {slide.title.map((part, pi) =>
                          part === slide.accent
                            ? <em key={pi}>{part}</em>
                            : <span key={pi}>{part}</span>
                        )}
                      </h1>
                      <p className="hero-desc">{slide.desc}</p>
                      <div className="hero-actions">
                        <Link to="/products" className="btn-hero-primary">{slide.cta1}</Link>
                        <Link to={i === 2 ? '/contact' : '/about'} className="btn-hero-secondary">{slide.cta2}</Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button className="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev">
            <span className="carousel-control-prev-icon" />
          </button>
          <button className="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next">
            <span className="carousel-control-next-icon" />
          </button>
        </div>
      </section>

      {/* ════ TRUST / FEATURE STRIP ════ */}
      <div style={{
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border)',
        padding: '1.25rem 0',
      }}>
        <div className="container">
          <div className="row g-3">
            {TRUST_FEATURES.map((feat, i) => (
              <div className="col-6 col-lg-3" key={i}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: 10,
                    background: 'var(--accent-soft)', color: 'var(--accent)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.25rem', flexShrink: 0,
                  }}>
                    {feat.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>{feat.title}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{feat.desc}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ════ POPULAR CATEGORIES ════ */}
      <section className="si-section">
        <div className="container">
          <div className="row align-items-end mb-4">
            <div className="col fade-up">
              <span className="section-eyebrow">Browse by Type</span>
              <h2 className="section-title">Popular <em>Categories</em></h2>
              <div className="section-divider" />
              <p className="section-desc">
                Find exactly what your project needs from our curated electronics families.
              </p>
            </div>
            <div className="col-auto fade-up delay-2">
              <Link to="/products" className="nav-btn-outline">Explore Catalog →</Link>
            </div>
          </div>

          {loading ? (
            <div className="si-empty-state">
              <span>⏳</span>
              <p>Loading categories…</p>
            </div>
          ) : categories.length === 0 ? (
            <div className="si-empty-state">
              <span>📦</span>
              <p>No categories available right now.</p>
            </div>
          ) : (
            <div className="row g-3 g-md-4">
              {categories.map((cat, i) => (
                <div
                  className={`col-6 col-sm-4 col-lg-3 fade-up delay-${(i % 4) + 1}`}
                  key={cat._id}
                >
                  <Link to={`/category/${cat._id}`} style={{ textDecoration: 'none' }}>
                    <div className="si-cat-card h-100">
                      <div className="si-cat-img-wrap" style={{ background: '#fff' }}>
                        <img
                          src={getCategoryImage(cat.picture)}
                          alt={cat.category}
                          className="si-cat-img"
                          onError={e => { e.target.style.display = 'none' }}
                        />
                      </div>
                      <div className="si-cat-name">{cat.category}</div>
                      <div className="si-cat-count">
                        {cat.count || 0} {cat.count === 1 ? 'component' : 'components'}
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ════ FEATURED ELECTRONIC COMPONENTS ════ */}
      <section className="si-section si-section-alt">
        <div className="container">
          <div className="row align-items-end mb-4">
            <div className="col fade-up">
              <span className="section-eyebrow">Handpicked for Makers</span>
              <h2 className="section-title">Featured <em>Components</em></h2>
              <div className="section-divider" />
              <p className="section-desc">
                Genuine boards, sensors, displays, and modules with transparent INR pricing and technical specifications.
              </p>
            </div>
            <div className="col-auto fade-up delay-2">
              <Link to="/products" className="nav-btn-outline">View All ({products.length}) →</Link>
            </div>
          </div>

          {loading ? (
            <div className="si-empty-state">
              <span>⏳</span>
              <p>Loading electronic components…</p>
            </div>
          ) : products.length === 0 ? (
            <div className="si-empty-state">
              <span>🔍</span>
              <p>No electronic components found.</p>
            </div>
          ) : (
            <div className="row g-3 g-md-4">
              {products.map((product, i) => {
                const discounted = getDiscountedPrice(product)
                const hasDiscount = Number(product.discount) > 0
                const catLabel = typeof product.category === 'object' ? product.category?.category : product.category
                const isOutOfStock = product.stockStatus === 'outOfStock'
                return (
                  <div
                    className={`col-12 col-sm-6 col-lg-3 fade-up delay-${(i % 4) + 1}`}
                    key={product._id}
                  >
                    <div className="si-prod-card">

                      {/* Image area */}
                      <Link to={`/product/${product._id}`} className="si-prod-img-wrap" style={{ display: 'block', background: '#fff' }}>
                        {product.images ? (
                          <img
                            src={getProductImage(product.images)}
                            alt={product.name}
                            className="si-prod-img"
                            onError={e => { e.target.style.display = 'none' }}
                          />
                        ) : (
                          <div className="si-prod-img-placeholder">
                            <span>📦</span>
                          </div>
                        )}

                        {product.tag && (
                          <span className="si-prod-badge">{product.tag}</span>
                        )}
                        {hasDiscount && (
                          <span style={{
                            position: 'absolute', top: 12, right: 12,
                            background: '#198754', color: '#fff',
                            fontSize: '0.67rem', fontWeight: 700,
                            padding: '3px 9px', borderRadius: 20, zIndex: 2,
                          }}>
                            {product.discount}% OFF
                          </span>
                        )}

                        {/* Hover action bar */}
                        <div className="si-prod-actions">
                          <span className="si-btn-view">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            View Specs & Details
                          </span>
                        </div>
                      </Link>

                      {/* Info area */}
                      <div className="si-prod-body">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          {catLabel && <div className="si-prod-cat">{catLabel}</div>}
                          <span style={{
                            fontSize: '0.66rem', fontWeight: 700,
                            color: isOutOfStock ? '#dc3545' : '#198754',
                            whiteSpace: 'nowrap',
                          }}>
                            {isOutOfStock ? '● Out of Stock' : `● In Stock (${product.stock})`}
                          </span>
                        </div>

                        <Link to={`/product/${product._id}`} className="si-prod-name" style={{ textDecoration: 'none' }}>
                          {product.name}
                        </Link>

                        {product.brandName && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                            Brand: <strong>{product.brandName}</strong>
                          </div>
                        )}

                        {product.attributes && (
                          <div style={{
                            fontSize: '0.75rem',
                            color: 'var(--text-secondary)',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            lineHeight: 1.45,
                          }}>
                            {product.attributes}
                          </div>
                        )}

                        <div className="si-prod-footer">
                          <div className="si-prod-price-wrap">
                            <span className="si-prod-price">
                              ₹{discounted.toLocaleString('en-IN')}
                            </span>
                            {hasDiscount && (
                              <span className="si-prod-old">
                                ₹{Number(product.actualPrice).toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                          <button
                            className="si-btn-cart"
                            disabled={isOutOfStock || addingId === product._id}
                            onClick={(e) => handleAddToCart(e, product)}
                          >
                            {addingId === product._id ? 'Adding…' : isOutOfStock ? 'Sold Out' : '+ Cart'}
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* ════ STATS STRIP ════ */}
      <div className="stats-strip">
        <div className="container">
          <div className="row align-items-center text-center g-3">
            {[
              { num: `${products.length}+`, label: 'Listed Components' },
              { num: '700+',    label: 'Customers Served' },
              { num: '2021',    label: 'Serving Since' },
              { num: '98%',     label: 'Customer Satisfaction' },
            ].map(({ num, label }, i) => (
              <React.Fragment key={i}>
                {i > 0 && <div className="col-auto d-none d-md-block"><div className="stat-divider" /></div>}
                <div className="col stat-item">
                  <div className="stat-num">{num}</div>
                  <div className="stat-label">{label}</div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* ════ TESTIMONIALS ════ */}
      <section className="si-section">
        <div className="container">
          <div className="text-center mb-5 fade-up">
            <span className="section-eyebrow">What Makers Say</span>
            <h2 className="section-title">Loved by the <em>Community</em></h2>
            <div className="section-divider mx-auto" />
          </div>
          <div className="row g-4">
            {TESTIMONIALS.map((t, i) => (
              <div className={`col-md-4 fade-up delay-${i + 1}`} key={i}>
                <div className="testi-card h-100">
                  <div className="testi-quote">&ldquo;</div>
                  <div className="testi-stars">{'★'.repeat(t.stars)}</div>
                  <p className="testi-text">{t.text}</p>
                  <div className="testi-author">
                    <div className="testi-avatar">{t.initials}</div>
                    <div>
                      <div className="testi-name">{t.name}</div>
                      <div className="testi-role">{t.role}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════ NEWSLETTER ════ */}
      <section className="si-section si-section-alt">
        <div className="container">
          <div className="newsletter-wrap fade-up">
            <div className="row align-items-center g-4">
              <div className="col-lg-6">
                <h2 className="newsletter-title">Stay Ahead of the Curve</h2>
                <p className="newsletter-desc">
                  Get launch alerts, project tutorials, and exclusive deals straight to your inbox.
                </p>
              </div>
              <div className="col-lg-6">
                <form className="newsletter-form" onSubmit={handleSubscribe}>
                  <input
                    type="email"
                    className="newsletter-input"
                    placeholder="Your email address"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn-newsletter">Subscribe</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}

export default Home