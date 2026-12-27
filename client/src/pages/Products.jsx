import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'

const Products = () => {
  const navigate = useNavigate()

  const [products,     setProducts]     = useState([])
  const [loading,      setLoading]      = useState(true)
  const [activeFilter, setActiveFilter] = useState('All')
  const [query,        setQuery]        = useState('')
  const [sortBy,       setSortBy]       = useState('default')
  const [cats,         setCats]         = useState(['All'])
  const [addingId,     setAddingId]     = useState(null)
  const [toast,        setToast]        = useState('')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('/api/product/')
        const data = res.data.data || []
        setProducts(data)
        const uniqueCats = ['All', ...new Set(data.map(p => p.category?.category || p.category).filter(Boolean))]
        setCats(uniqueCats)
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
  }, [products, activeFilter, query, sortBy])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const handleAddToCart = async (e, product) => {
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
    } catch {
      showToast('Failed to add item to cart.')
    } finally {
      setAddingId(null)
    }
  }

  const getDiscounted = (p) => {
    const price    = Number(p.actualPrice) || 0
    const discount = Number(p.discount)    || 0
    return Math.round(price - (price * discount / 100))
  }

  const getImage = (p) => {
    if (!p.images) return null
    if (p.images.startsWith('http')) return p.images
    const filename = p.images.replace(/\\/g, '/').split('/').pop()
    return `/api/product/${encodeURIComponent(filename)}`
  }

  const q = query.trim().toLowerCase()
  let filtered = products.filter(p => {
    const catName    = p.category?.category || p.category || ''
    const matchCat   = activeFilter === 'All' || catName === activeFilter
    const matchQuery = !q || [p.name, p.brandName, p.description, p.attributes, catName]
      .some(field => (field || '').toLowerCase().includes(q))
    return matchCat && matchQuery
  })

  if (sortBy === 'price-asc')  filtered = [...filtered].sort((a, b) => getDiscounted(a) - getDiscounted(b))
  if (sortBy === 'price-desc') filtered = [...filtered].sort((a, b) => getDiscounted(b) - getDiscounted(a))
  if (sortBy === 'discount')   filtered = [...filtered].sort((a, b) => Number(b.discount || 0) - Number(a.discount || 0))

  return (
    <>
      <Navbar />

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

      <div className="products-page">
        <div className="products-hero">
          <div className="container">
            <div className="si-breadcrumb">
              <Link to="/">Home</Link><span>›</span>Electronic Components
            </div>
            <h1 className="section-title">All Electronic <em>Components</em></h1>
            <div className="section-divider" />
            <p className="section-desc">
              Explore {products.length} genuine microcontrollers, single-board computers, sensors, displays, motor drivers, and power modules with full technical specs & INR pricing.
            </p>
          </div>
        </div>

        <section className="si-section">
          <div className="container">

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
              <div className="search-bar-wrap" style={{ flex: '1 1 280px', maxWidth: 440 }}>
                <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  type="text"
                  placeholder="Search Arduino, ESP32, DHT22, Raspberry Pi, sensor…"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Sort:</span>
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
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

            <div className="filter-bar mb-4">
              {cats.map(cat => (
                <button key={cat} className={`filter-btn${activeFilter === cat ? ' active' : ''}`}
                  onClick={() => setActiveFilter(cat)}>{cat}</button>
              ))}
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Showing {filtered.length} component{filtered.length !== 1 ? 's' : ''}
              {activeFilter !== 'All' ? ` in ${activeFilter}` : ''}
              {q ? ` matching "${query}"` : ''}
            </p>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>⏳</div>
                <p>Loading electronic components…</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-5">
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                <p style={{ color: 'var(--text-muted)' }}>No components match your search.</p>
                <button className="filter-btn active mt-2" onClick={() => { setQuery(''); setActiveFilter('All') }}>
                  Reset Filters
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
                            <span className="prod-badge" style={{ left: 'auto', right: 12, background: '#198754' }}>
                              {p.discount}% OFF
                            </span>
                          )}
                          <div className="prod-actions">
                            <button className="btn-prod-action" onClick={(e) => { e.stopPropagation(); navigate(`/product/${p._id}`) }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                              Specs & Details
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
      <Footer />
    </>
  )
}

export default Products