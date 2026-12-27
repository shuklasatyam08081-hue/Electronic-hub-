import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'

const getWishlist = () => {
  try {
    return JSON.parse(localStorage.getItem('eh-wishlist') || '[]')
  } catch {
    return []
  }
}

const Products = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [products,     setProducts]     = useState([])
  const [loading,      setLoading]      = useState(true)
  const [activeFilter, setActiveFilter] = useState(searchParams.get('cat') || 'All')
  const [query,        setQuery]        = useState(searchParams.get('q') || '')
  const [sortBy,       setSortBy]       = useState('default')
  const [cats,         setCats]         = useState(['All'])
  const [inStockOnly,  setInStockOnly]  = useState(false)
  const [maxPrice,     setMaxPrice]     = useState(6000)
  const [priceCap,     setPriceCap]     = useState(6000)
  const [wishlist,     setWishlist]     = useState(getWishlist)
  const [quickView,    setQuickView]    = useState(null)
  const [addingId,     setAddingId]     = useState(null)
  const [toast,        setToast]        = useState('')

  useEffect(() => {
    const urlCat = searchParams.get('cat')
    const urlQ = searchParams.get('q')
    if (urlCat !== null) setActiveFilter(urlCat || 'All')
    if (urlQ !== null) setQuery(urlQ)
  }, [searchParams])

  const getDiscounted = (p) => {
    const price    = Number(p.actualPrice) || 0
    const discount = Number(p.discount)    || 0
    return Math.round(price - (price * discount / 100))
  }

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('/api/product/')
        const data = res.data.data || []
        setProducts(data)
        const uniqueCats = ['All', ...new Set(data.map(p => p.category?.category || p.category).filter(Boolean))]
        setCats(uniqueCats)
        const highest = Math.max(500, ...data.map(getDiscounted))
        const rounded = Math.ceil(highest / 500) * 500
        setPriceCap(rounded)
        setMaxPrice(rounded)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  const observerRef = useRef(null)
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.05 }
    )
    document.querySelectorAll('.fade-up').forEach(el => observerRef.current.observe(el))
    return () => observerRef.current?.disconnect()
  }, [products, activeFilter, query, sortBy, inStockOnly, maxPrice, wishlist])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const toggleWishlist = (e, id, name) => {
    e.stopPropagation()
    setWishlist(prev => {
      const exists = prev.includes(id)
      const next = exists ? prev.filter(x => x !== id) : [...prev, id]
      localStorage.setItem('eh-wishlist', JSON.stringify(next))
      showToast(exists ? `Removed ${name} from wishlist` : `♥ Saved ${name} to wishlist`)
      return next
    })
  }

  const handleAddToCart = async (e, product) => {
    if (e) e.stopPropagation()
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
    } catch {
      showToast('Failed to add item to cart.')
    } finally {
      setAddingId(null)
    }
  }

  const getImage = (p) => {
    if (!p?.images) return null
    if (p.images.startsWith('http')) return p.images
    const filename = p.images.replace(/\\/g, '/').split('/').pop()
    return `/api/product/${encodeURIComponent(filename)}`
  }

  const parseSpecs = (attrText) => {
    if (!attrText) return []
    return attrText.split('|').map(s => s.trim()).filter(Boolean).slice(0, 6).map(part => {
      const idx = part.indexOf(':')
      return idx > 0
        ? { key: part.slice(0, idx).trim(), val: part.slice(idx + 1).trim() }
        : { key: 'Spec', val: part }
    })
  }

  const selectCategory = (cat) => {
    setActiveFilter(cat)
    const params = new URLSearchParams(searchParams)
    if (cat === 'All' || cat === '__wishlist__') params.delete('cat')
    else params.set('cat', cat)
    setSearchParams(params, { replace: true })
  }

  const resetFilters = () => {
    setQuery('')
    setActiveFilter('All')
    setInStockOnly(false)
    setMaxPrice(priceCap)
    setSortBy('default')
    setSearchParams({}, { replace: true })
  }

  const q = query.trim().toLowerCase()
  let filtered = products.filter(p => {
    const catName    = p.category?.category || p.category || ''
    const matchCat   = activeFilter === 'All'
      ? true
      : activeFilter === '__wishlist__'
        ? wishlist.includes(p._id)
        : catName === activeFilter
    const matchQuery = !q || [p.name, p.brandName, p.description, p.attributes, catName]
      .some(field => (field || '').toLowerCase().includes(q))
    const matchStock = !inStockOnly || p.stockStatus !== 'outOfStock'
    const matchPrice = getDiscounted(p) <= maxPrice
    return matchCat && matchQuery && matchStock && matchPrice
  })

  if (sortBy === 'price-asc')  filtered = [...filtered].sort((a, b) => getDiscounted(a) - getDiscounted(b))
  if (sortBy === 'price-desc') filtered = [...filtered].sort((a, b) => getDiscounted(b) - getDiscounted(a))
  if (sortBy === 'discount')   filtered = [...filtered].sort((a, b) => Number(b.discount || 0) - Number(a.discount || 0))

  const hasActiveFilters = activeFilter !== 'All' || q || inStockOnly || maxPrice < priceCap || sortBy !== 'default'

  return (
    <>
      <Navbar />

      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 2100,
          background: '#1a1a2e', color: '#fff',
          borderLeft: '4px solid var(--accent)',
          borderRadius: 10, padding: '0.85rem 1.25rem',
          boxShadow: '0 12px 32px rgba(0,0,0,0.28)',
          fontSize: '0.88rem', fontWeight: 500, maxWidth: 360,
        }}>
          {toast}
        </div>
      )}

      <div className="products-page">
        <div className="products-hero">
          <div className="container">
            <div className="si-breadcrumb">
              <Link to="/">Home</Link><span>›</span>Electronic Components
            </div>
            <h1 className="section-title">All Electronic <em>Components</em></h1>
            <div className="section-divider" />
            <p className="section-desc">
              Explore {products.length} genuine microcontrollers, single-board computers, sensors, displays, motor drivers, and relay modules with full specs & INR pricing.
            </p>
          </div>
        </div>

        <section className="si-section">
          <div className="container">

            {/* Search + Price + Stock + Sort */}
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: '1rem 1.25rem',
              marginBottom: '1.25rem',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div className="search-bar-wrap" style={{ flex: '1 1 250px', maxWidth: 380 }}>
                <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  type="text"
                  placeholder="Search Arduino, ESP32, DHT22, sensor…"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  Max Price: <span style={{ color: 'var(--accent)' }}>₹{maxPrice.toLocaleString('en-IN')}</span>
                </label>
                <input
                  type="range"
                  min="100"
                  max={priceCap}
                  step="50"
                  value={maxPrice}
                  onChange={e => setMaxPrice(Number(e.target.value))}
                  style={{ accentColor: 'var(--accent)', width: 120, cursor: 'pointer' }}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={e => setInStockOnly(e.target.checked)}
                  style={{ accentColor: 'var(--accent)', width: 15, height: 15 }}
                />
                In Stock Only
              </label>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Sort:</span>
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{
                  background: 'var(--bg-primary)', border: '1px solid var(--border)',
                  color: 'var(--text-primary)', borderRadius: 'var(--radius-sm)',
                  padding: '0.45rem 0.85rem', fontSize: '0.85rem', cursor: 'pointer', outline: 'none',
                }}>
                  <option value="default">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="discount">Highest Discount</option>
                </select>
              </div>
            </div>

            {/* Category + Wishlist Filter Pills */}
            <div className="filter-bar mb-3">
              {cats.map(cat => (
                <button key={cat} className={`filter-btn${activeFilter === cat ? ' active' : ''}`}
                  onClick={() => selectCategory(cat)}>{cat}</button>
              ))}
              <button
                className={`filter-btn${activeFilter === '__wishlist__' ? ' active' : ''}`}
                onClick={() => selectCategory('__wishlist__')}
              >
                ♥ Wishlist ({wishlist.length})
              </button>
            </div>

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                Showing <strong>{filtered.length}</strong> component{filtered.length !== 1 ? 's' : ''}
                {activeFilter === '__wishlist__' ? ' in your wishlist' : activeFilter !== 'All' ? ` in ${activeFilter}` : ''}
                {q ? ` matching "${query}"` : ''}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  style={{
                    background: 'none', border: 'none', color: 'var(--accent)',
                    fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', padding: 0,
                  }}
                >
                  ✕ Clear all filters
                </button>
              )}
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>⏳</div>
                <p>Loading electronic components…</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-5">
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{activeFilter === '__wishlist__' ? '💔' : '🔍'}</div>
                <p style={{ color: 'var(--text-muted)' }}>
                  {activeFilter === '__wishlist__' ? 'Your wishlist is empty. Tap the heart icon on any component to save it!' : 'No components match your filters.'}
                </p>
                <button className="filter-btn active mt-2" onClick={resetFilters}>
                  Show All Components
                </button>
              </div>
            ) : (
              <div className="row g-3 g-md-4">
                {filtered.map((p, i) => {
                  const discountedPrice = getDiscounted(p)
                  const imgUrl          = getImage(p)
                  const hasDiscount     = Number(p.discount) > 0
                  const catName         = p.category?.category || p.category || ''
                  const isOutOfStock    = p.stockStatus === 'outOfStock'
                  const isSaved         = wishlist.includes(p._id)
                  return (
                    <div className={`col-12 col-sm-6 col-lg-3 fade-up delay-${(i % 4) + 1}`} key={p._id}>
                      <div className="prod-card h-100">
                        <div className="prod-img-wrap" style={{ background: '#fff', cursor: 'pointer' }}
                          onClick={() => navigate(`/product/${p._id}`)}>
                          {imgUrl ? (
                            <img src={imgUrl} alt={p.name} className="prod-img-inner"
                              onError={e => { e.currentTarget.style.display = 'none' }} />
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '3rem' }}>📦</div>
                          )}
                          {p.tag && <span className="prod-badge">{p.tag}</span>}
                          {hasDiscount && (
                            <span className="prod-badge" style={{ left: 'auto', right: 48, background: '#198754' }}>
                              {p.discount}% OFF
                            </span>
                          )}
                          {/* Wishlist Heart */}
                          <button
                            type="button"
                            onClick={(e) => toggleWishlist(e, p._id, p.name)}
                            title={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                            aria-label="Toggle wishlist"
                            style={{
                              position: 'absolute', top: 10, right: 10, zIndex: 4,
                              width: 32, height: 32, borderRadius: '50%',
                              border: '1px solid #e5e7eb',
                              background: isSaved ? '#ff4d6d' : 'rgba(255,255,255,0.92)',
                              color: isSaved ? '#fff' : '#333',
                              fontSize: '0.9rem', cursor: 'pointer',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                            }}
                          >
                            {isSaved ? '♥' : '♡'}
                          </button>

                          <div className="prod-actions">
                            <button className="btn-prod-action" onClick={(e) => { e.stopPropagation(); setQuickView(p) }}>
                              Quick View
                            </button>
                            <button className="btn-prod-action" onClick={(e) => { e.stopPropagation(); navigate(`/product/${p._id}`) }}>
                              Full Specs →
                            </button>
                          </div>
                        </div>
                        <div className="prod-body">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: '0.35rem' }}>
                            <div className="prod-cat" style={{ marginBottom: 0 }}>{catName}</div>
                            <span style={{ fontSize: '0.67rem', fontWeight: 700, color: isOutOfStock ? '#dc3545' : '#198754', whiteSpace: 'nowrap' }}>
                              {isOutOfStock ? '● Out of Stock' : `● In Stock (${p.stock})`}
                            </span>
                          </div>
                          <div className="prod-name" style={{ cursor: 'pointer' }} onClick={() => navigate(`/product/${p._id}`)}>
                            {p.name}
                          </div>
                          {p.brandName && <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 4 }}>Brand: <strong>{p.brandName}</strong></div>}
                          {p.attributes && (
                            <div style={{
                              fontSize: '0.74rem', color: 'var(--text-secondary)',
                              marginBottom: '0.75rem',
                              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                              overflow: 'hidden', lineHeight: 1.45,
                            }}>
                              {p.attributes}
                            </div>
                          )}
                          <div className="prod-footer">
                            <div>
                              <span className="prod-price">₹{discountedPrice.toLocaleString('en-IN')}</span>
                              {hasDiscount && <span className="prod-old">₹{Number(p.actualPrice).toLocaleString('en-IN')}</span>}
                            </div>
                            <button
                              className="btn-add-cart"
                              disabled={isOutOfStock || addingId === p._id}
                              onClick={(e) => handleAddToCart(e, p)}
                            >
                              {addingId === p._id ? 'Adding…' : isOutOfStock ? 'Sold Out' : '+ Cart'}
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
      </div>

      {/* Quick View Modal */}
      {quickView && (
        <>
          <div
            onClick={() => setQuickView(null)}
            style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          />
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            zIndex: 2001, width: 'min(760px, 94vw)', maxHeight: '90vh', overflowY: 'auto',
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 18, padding: '1.5rem', boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
          }}>
            <button
              onClick={() => setQuickView(null)}
              style={{
                position: 'absolute', top: 14, right: 14,
                background: 'var(--chip-bg)', color: 'var(--text-primary)',
                border: 'none', borderRadius: '50%', width: 34, height: 34,
                fontSize: '1rem', cursor: 'pointer', fontWeight: 700,
              }}
            >✕</button>

            <div className="row g-4 align-items-center">
              <div className="col-md-5">
                <div style={{ background: '#fff', borderRadius: 14, padding: '1.25rem', textAlign: 'center', border: '1px solid var(--border)' }}>
                  <img
                    src={getImage(quickView)}
                    alt={quickView.name}
                    style={{ maxHeight: 220, maxWidth: '100%', objectFit: 'contain' }}
                  />
                </div>
              </div>
              <div className="col-md-7">
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                  {quickView.category?.category || 'Component'}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0.3rem 0' }}>
                  {quickView.name}
                </h3>
                {quickView.brandName && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                    Brand: <strong>{quickView.brandName}</strong>
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: '0.8rem' }}>
                  <span style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--font-display)' }}>
                    ₹{getDiscounted(quickView).toLocaleString('en-IN')}
                  </span>
                  {Number(quickView.discount) > 0 && (
                    <>
                      <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                        ₹{Number(quickView.actualPrice).toLocaleString('en-IN')}
                      </span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#198754' }}>
                        {quickView.discount}% OFF
                      </span>
                    </>
                  )}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '0.9rem' }}>
                  {quickView.description}
                </p>
                {quickView.attributes && (
                  <div style={{ background: 'var(--bg-primary)', borderRadius: 10, padding: '0.7rem 0.9rem', marginBottom: '1rem' }}>
                    {parseSpecs(quickView.attributes).map((s, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: '0.76rem', padding: '3px 0', borderBottom: idx < 5 ? '1px solid var(--border)' : 'none' }}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{s.key}</span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600, textAlign: 'right' }}>{s.val}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    className="btn-add-cart"
                    style={{ flex: 1, padding: '0.7rem 1rem', fontSize: '0.88rem' }}
                    disabled={quickView.stockStatus === 'outOfStock' || addingId === quickView._id}
                    onClick={(e) => handleAddToCart(e, quickView)}
                  >
                    {addingId === quickView._id ? 'Adding…' : '+ Add to Cart'}
                  </button>
                  <button
                    className="nav-btn-outline"
                    style={{ padding: '0.7rem 1.1rem' }}
                    onClick={() => { setQuickView(null); navigate(`/product/${quickView._id}`) }}
                  >
                    Full Details →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <Footer />
    </>
  )
}

export default Products
