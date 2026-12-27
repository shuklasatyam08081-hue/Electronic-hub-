import React, { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const getWishlist = () => {
  try { return JSON.parse(localStorage.getItem('eh-wishlist') || '[]') } catch { return [] }
}

const ProductDetails = () => {
  const { id }   = useParams()
  const navigate = useNavigate()
  const userId   = localStorage.getItem('id')

  const [data,      setData]      = useState(null)
  const [related,   setRelated]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [cartMsg,   setCartMsg]   = useState('')
  const [adding,    setAdding]    = useState(false)
  const [imgError,  setImgError]  = useState(false)
  const [qty,       setQty]       = useState(1)
  const [saved,     setSaved]     = useState(false)
  const [copied,    setCopied]    = useState(false)
  const [pincode,   setPincode]   = useState('')
  const [pinResult, setPinResult] = useState(null)

  /* ── Fetch product + related ── */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setLoading(true)
    setImgError(false)
    setQty(1)
    setCartMsg('')
    setSaved(getWishlist().includes(id))

    const fetchData = async () => {
      try {
        const res = await axios.get(`/api/product/details/${id}`)
        const product = res.data.data
        setData(product)
        const catId = typeof product?.category === 'object' ? product.category?._id : product?.category
        if (catId) {
          const relRes = await axios.get(`/api/product/category/${catId}`)
          setRelated((relRes.data.data || []).filter(p => p._id !== id).slice(0, 4))
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  const getImage = (img) => {
    if (!img) return null
    if (img.startsWith('http')) return img
    const filename = img.replace(/\\/g, '/').split('/').pop()
    return `/api/product/${encodeURIComponent(filename)}`
  }

  const parseSpecs = (attrText) => {
    if (!attrText) return []
    return attrText.split('|').map(s => s.trim()).filter(Boolean).map(part => {
      const idx = part.indexOf(':')
      if (idx > 0) return { key: part.slice(0, idx).trim(), val: part.slice(idx + 1).trim() }
      return { key: null, val: part }
    })
  }

  const getDiscounted = (p = data) => {
    const price    = Number(p?.actualPrice) || 0
    const discount = Number(p?.discount)    || 0
    return Math.round(price - (price * discount / 100))
  }

  const handleToggleWishlist = () => {
    const list = getWishlist()
    const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id]
    localStorage.setItem('eh-wishlist', JSON.stringify(next))
    setSaved(!list.includes(id))
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy link:', window.location.href)
    }
  }

  const handleCheckPincode = (e) => {
    e.preventDefault()
    const clean = pincode.replace(/\D/g, '')
    if (clean.length !== 6) {
      setPinResult({ ok: false, msg: 'Please enter a valid 6-digit Indian pincode.' })
      return
    }
    if (clean.startsWith('201') || clean.startsWith('110') || clean.startsWith('122')) {
      setPinResult({ ok: true, msg: 'Express Delivery in 1–2 business days from our Noida hub · COD available!' })
    } else if (['4', '5', '6', '2', '3'].includes(clean[0])) {
      setPinResult({ ok: true, msg: 'Standard Delivery in 2–4 business days · Free shipping above ₹999 · COD available!' })
    } else {
      setPinResult({ ok: true, msg: 'Tracked Delivery in 4–6 business days across India · COD available!' })
    }
  }

  const handleCart = async () => {
    if (!userId) {
      navigate('/login')
      return
    }
    setAdding(true)
    setCartMsg('')
    try {
      const res = await axios.post('/api/cart', {
        userId,
        productId: id,
        quantity: qty,
      })
      setCartMsg(res.data.msg || 'Added to cart!')
      window.dispatchEvent(new Event('eh-cart-updated'))
    } catch {
      setCartMsg('Something went wrong. Try again.')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return (
    <>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '8rem 0', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>⏳</div>
        <p>Loading product…</p>
      </div>
    </>
  )

  if (!data) return (
    <>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '8rem 0', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>😕</div>
        <p>Product not found.</p>
        <button className="btn-hero-primary" onClick={() => navigate('/products')} style={{ marginTop: '1rem' }}>
          Browse Products
        </button>
      </div>
    </>
  )

  const imgUrl      = getImage(data.images)
  const discounted  = getDiscounted()
  const hasDiscount = Number(data.discount) > 0
  const savings     = Number(data.actualPrice) - discounted
  const catName     = typeof data.category === 'object' ? data.category?.category : data.category

  return (
    <>
      <Navbar />

      <div style={{ marginTop: 66, padding: '3rem 0 5rem', background: 'var(--bg-primary)', minHeight: '100vh' }}>
        <div className="container">

          {/* Breadcrumb */}
          <div className="si-breadcrumb" style={{ marginBottom: '2rem' }}>
            <Link to="/">Home</Link><span>›</span>
            <Link to="/products">Products</Link><span>›</span>
            {catName && (
              <>
                <Link to={typeof data.category === 'object' ? `/category/${data.category._id}` : '/products'}>
                  {catName}
                </Link>
                <span>›</span>
              </>
            )}
            <span style={{ color: 'var(--text-primary)' }}>{data.name}</span>
          </div>

          <div className="row g-5">

            {/* ── LEFT: Image ── */}
            <div className="col-lg-5">
              <div style={{
                background:   'var(--bg-card)',
                border:       '1.5px solid var(--border)',
                borderRadius: 24,
                overflow:     'hidden',
                position:     'sticky',
                top:          90,
              }}>
                <div style={{
                  height:         380,
                  background:     '#ffffff',
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  position:       'relative',
                  overflow:       'hidden',
                }}>
                  {imgUrl && !imgError ? (
                    <img
                      src={imgUrl}
                      alt={data.name}
                      onError={() => setImgError(true)}
                      style={{ maxHeight: 340, maxWidth: '90%', objectFit: 'contain', transition: 'transform 0.4s ease' }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    />
                  ) : (
                    <div style={{ fontSize: '5rem', opacity: 0.3 }}>📦</div>
                  )}

                  <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {data.tag && (
                      <span style={{
                        background: 'var(--accent)', color: '#fff',
                        fontSize: '0.7rem', fontWeight: 700,
                        letterSpacing: '.06em', textTransform: 'uppercase',
                        padding: '4px 12px', borderRadius: 20,
                      }}>{data.tag}</span>
                    )}
                    {hasDiscount && (
                      <span style={{
                        background: '#28a745', color: '#fff',
                        fontSize: '0.7rem', fontWeight: 700,
                        padding: '4px 12px', borderRadius: 20,
                      }}>{data.discount}% OFF</span>
                    )}
                    {data.stockStatus === 'outOfStock' && (
                      <span style={{
                        background: '#dc3545', color: '#fff',
                        fontSize: '0.7rem', fontWeight: 700,
                        padding: '4px 12px', borderRadius: 20,
                      }}>Out of Stock</span>
                    )}
                  </div>
                </div>

                {/* Info chips */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '1rem 1.2rem', borderTop: '1px solid var(--border)' }}>
                  {[
                    data.freeDelivery === 'true' && { icon: '🚚', label: 'Free Delivery' },
                    data.isCod        === 'true' && { icon: '💵', label: 'Cash on Delivery' },
                    data.returnPolicy             && { icon: '↩️', label: data.returnPolicy },
                    data.replacementPolicy        && { icon: '🔄', label: data.replacementPolicy },
                  ].filter(Boolean).map((chip, i) => (
                    <span key={i} style={{
                      background: 'var(--accent-soft)', color: 'var(--accent)',
                      border: '1px solid rgba(224,92,42,.2)', borderRadius: 20,
                      fontSize: '0.74rem', fontWeight: 600, padding: '4px 12px',
                      display: 'flex', alignItems: 'center', gap: 4,
                    }}>
                      {chip.icon} {chip.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* ── RIGHT: Details ── */}
            <div className="col-lg-7">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  {catName && (
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '0.4rem' }}>
                      {catName}
                    </div>
                  )}
                  <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2, marginBottom: '0.4rem' }}>
                    {data.name}
                  </h1>
                  {data.brandName && (
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      By <strong style={{ color: 'var(--text-secondary)' }}>{data.brandName}</strong>
                    </p>
                  )}
                </div>

                {/* Wishlist + Share */}
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                    style={{
                      width: 40, height: 40, borderRadius: '50%',
                      border: '1.5px solid var(--border)',
                      background: saved ? '#ff4d6d' : 'var(--bg-card)',
                      color: saved ? '#fff' : 'var(--text-primary)',
                      fontSize: '1.1rem', cursor: 'pointer',
                    }}
                  >
                    {saved ? '♥' : '♡'}
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    title="Copy product link"
                    style={{
                      padding: '0 12px', height: 40, borderRadius: 20,
                      border: '1.5px solid var(--border)',
                      background: 'var(--bg-card)', color: 'var(--text-primary)',
                      fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap',
                    }}
                  >
                    {copied ? '✓ Copied' : 'Share'}
                  </button>
                </div>
              </div>

              <div style={{ width: 48, height: 3, background: 'var(--accent)', borderRadius: 2, marginBottom: '1.3rem' }} />

              {/* Price */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: '1rem', flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, color: 'var(--accent)' }}>
                  ₹{discounted.toLocaleString('en-IN')}
                </span>
                {hasDiscount && (
                  <>
                    <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                      ₹{Number(data.actualPrice).toLocaleString('en-IN')}
                    </span>
                    <span style={{ background: 'rgba(40,167,69,.12)', color: '#28a745', border: '1px solid rgba(40,167,69,.25)', borderRadius: 20, fontSize: '0.8rem', fontWeight: 700, padding: '3px 12px' }}>
                      You save ₹{savings.toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </div>

              {/* Stock status */}
              <div style={{ marginBottom: '1.3rem' }}>
                {data.stockStatus === 'inStock' ? (
                  <span style={{ color: '#28a745', fontWeight: 600, fontSize: '0.88rem' }}>
                    ✓ In Stock ({data.stock} units available)
                  </span>
                ) : (
                  <span style={{ color: '#dc3545', fontWeight: 600, fontSize: '0.88rem' }}>
                    ✗ Out of Stock
                  </span>
                )}
              </div>

              {/* Quantity + Add to Cart */}
              {cartMsg && (
                <div style={{
                  background: cartMsg.includes('wrong') ? 'rgba(220,53,69,.1)' : 'rgba(40,167,69,.1)',
                  border: `1px solid ${cartMsg.includes('wrong') ? 'rgba(220,53,69,.3)' : 'rgba(40,167,69,.3)'}`,
                  borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1rem',
                  fontSize: '0.88rem', fontWeight: 600,
                  color: cartMsg.includes('wrong') ? '#dc3545' : '#28a745',
                }}>
                  {cartMsg.includes('wrong') ? '❌' : '✅'} {cartMsg}
                </div>
              )}

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.6rem' }}>
                <div className="qty-stepper" style={{ height: 48 }}>
                  <button type="button" className="qty-btn" style={{ height: '100%', width: 38 }} onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                  <span className="qty-val" style={{ lineHeight: '48px', minWidth: 42 }}>{qty}</span>
                  <button type="button" className="qty-btn" style={{ height: '100%', width: 38 }} onClick={() => setQty(q => Math.min(5, q + 1))}>+</button>
                </div>

                <button
                  onClick={handleCart}
                  disabled={adding || data.stockStatus === 'outOfStock'}
                  style={{
                    flex: 1, minWidth: 160, height: 48,
                    background: data.stockStatus === 'outOfStock' ? 'var(--chip-bg)' : 'var(--accent)',
                    color: data.stockStatus === 'outOfStock' ? 'var(--text-muted)' : '#fff',
                    border: 'none', borderRadius: 12, padding: '0 1.5rem',
                    fontSize: '0.95rem', fontWeight: 700,
                    cursor: data.stockStatus === 'outOfStock' ? 'not-allowed' : 'pointer',
                  }}
                >
                  {adding ? '⏳ Adding…' : data.stockStatus === 'outOfStock' ? '🚫 Out of Stock' : `🛒 Add to Cart · ₹${(discounted * qty).toLocaleString('en-IN')}`}
                </button>

                <button
                  onClick={() => navigate('/user/dashboard/cart')}
                  style={{
                    height: 48, background: 'transparent', color: 'var(--accent)',
                    border: '2px solid var(--accent)', borderRadius: 12,
                    padding: '0 1.3rem', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer',
                  }}
                >
                  View Cart →
                </button>
              </div>

              {/* Delivery Pincode Checker */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1rem 1.2rem', marginBottom: '1.4rem' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  🚚 Check Delivery Estimate
                </div>
                <form onSubmit={handleCheckPincode} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={e => setPincode(e.target.value)}
                    placeholder="Enter 6-digit pincode (e.g. 201309)"
                    style={{
                      flex: '1 1 180px', background: 'var(--bg-primary)',
                      border: '1px solid var(--border)', borderRadius: 8,
                      padding: '0.5rem 0.85rem', fontSize: '0.86rem', color: 'var(--text-primary)', outline: 'none',
                    }}
                  />
                  <button type="submit" className="nav-btn-fill" style={{ padding: '0.5rem 1.1rem' }}>Check</button>
                </form>
                {pinResult && (
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, marginTop: '0.55rem', color: pinResult.ok ? '#198754' : '#dc3545' }}>
                    {pinResult.ok ? '✓ ' : '⚠ '}{pinResult.msg}
                  </div>
                )}
              </div>

              {/* Description */}
              {data.description && (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.2rem 1.4rem', marginBottom: '1.4rem' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                    Description
                  </div>
                  <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                    {data.description}
                  </p>
                </div>
              )}

              {/* Technical Specifications */}
              {data.attributes && (() => {
                const specs = parseSpecs(data.attributes)
                const hasKeyVals = specs.some(s => s.key)
                return (
                  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.2rem 1.4rem', marginBottom: '1.4rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                      Technical Specifications
                    </div>
                    {hasKeyVals ? (
                      <div>
                        {specs.map((spec, idx) => (
                          <div key={idx} style={{
                            display: 'flex', justifyContent: 'space-between', gap: 16,
                            padding: '0.55rem 0',
                            borderBottom: idx < specs.length - 1 ? '1px solid var(--border)' : 'none',
                            fontSize: '0.88rem',
                          }}>
                            <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{spec.key || 'Feature'}</span>
                            <span style={{ color: 'var(--text-primary)', fontWeight: 600, textAlign: 'right' }}>{spec.val}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                        {data.attributes}
                      </p>
                    )}
                  </div>
                )
              })()}

              {/* Dimensions */}
              {(data.height || data.width) && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: '1.4rem' }}>
                  {[
                    data.height && { label: 'Height', val: data.height },
                    data.width  && { label: 'Width',  val: data.width  },
                  ].filter(Boolean).map((spec, i) => (
                    <div key={i} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '0.9rem 1rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em' }}>{spec.label}</div>
                      <div style={{ fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: 4 }}>{spec.val}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Refund policy */}
              {data.refundPolicy && (
                <div style={{ background: 'rgba(224,92,42,.06)', border: '1px solid rgba(224,92,42,.2)', borderRadius: 12, padding: '0.9rem 1.1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  🛡️ <strong>Refund Policy:</strong> {data.refundPolicy}
                </div>
              )}
            </div>
          </div>

          {/* ── Related Electronic Components ── */}
          {related.length > 0 && (
            <div style={{ marginTop: '4rem' }}>
              <span className="section-eyebrow">You Might Also Need</span>
              <h2 className="section-title mb-4">Related <em>Components</em></h2>
              <div className="row g-3 g-md-4">
                {related.map(p => (
                  <div className="col-12 col-sm-6 col-lg-3" key={p._id}>
                    <Link to={`/product/${p._id}`} className="prod-card h-100" style={{ textDecoration: 'none' }}>
                      <div className="prod-img-wrap" style={{ background: '#fff' }}>
                        <img src={getImage(p.images)} alt={p.name} className="prod-img-inner" />
                        {Number(p.discount) > 0 && (
                          <span className="prod-badge" style={{ left: 'auto', right: 12, background: '#198754' }}>{p.discount}% OFF</span>
                        )}
                      </div>
                      <div className="prod-body">
                        <div className="prod-name">{p.name}</div>
                        <div className="prod-footer">
                          <span className="prod-price">₹{getDiscounted(p).toLocaleString('en-IN')}</span>
                          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)' }}>View →</span>
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      <Footer />
    </>
  )
}

export default ProductDetails
