import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const AdminHome = () => {
  const [stats, setStats] = useState({ products: 0, categories: 0, orders: 0, complaints: 0 })
  const [recentProducts, setRecentProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [pRes, cRes, oRes, cmpRes] = await Promise.allSettled([
          axios.get('/api/product'),
          axios.get('/api/category'),
          axios.get('/api/order/orders'),
          axios.get('/api/complaint'),
        ])
        const products = pRes.status === 'fulfilled' ? (pRes.value.data.data || []) : []
        const categories = cRes.status === 'fulfilled' ? (cRes.value.data.data || []) : []
        const orders = oRes.status === 'fulfilled' ? (oRes.value.data.data || []) : []
        const complaints = cmpRes.status === 'fulfilled' ? (cmpRes.value.data.data || []) : []

        setStats({
          products: products.length,
          categories: categories.filter(c => c.status === 'active').length,
          orders: orders.length,
          complaints: complaints.length,
        })
        setRecentProducts(products.slice(0, 6))
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [])

  const getProductImg = (img) => {
    if (!img) return ''
    if (img.startsWith('http')) return img
    return `/api/product/${encodeURIComponent(img.replace(/\\/g, '/').split('/').pop())}`
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 style={{ fontWeight: 700, color: '#1a1a2e', marginBottom: 4 }}>Admin Overview</h2>
          <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
            Manage Electronic Hub products, categories, customer orders, and inquiries.
          </p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link to="/admin/dashboard/addproduct" className="btn btn-primary fw-semibold">
            <i className="bi bi-plus-circle me-1"></i> Add New Product
          </Link>
          <Link to="/admin/dashboard/product" className="btn btn-outline-dark fw-semibold">
            <i className="bi bi-box-seam me-1"></i> Manage Products
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Active Products', value: stats.products, icon: 'bi-box-seam-fill', color: '#1565c0', bg: '#e3f2fd', to: '/admin/dashboard/product' },
          { label: 'Categories', value: stats.categories, icon: 'bi-tags-fill', color: '#ef6c00', bg: '#fff3e0', to: '/admin/dashboard/category' },
          { label: 'Customer Orders', value: stats.orders, icon: 'bi-cart-check-fill', color: '#2e7d32', bg: '#e8f5e9', to: '/admin/dashboard/orders' },
          { label: 'Messages / Complaints', value: stats.complaints, icon: 'bi-chat-dots-fill', color: '#6a1b9a', bg: '#f3e5f5', to: '/admin/dashboard/complaint' },
        ].map(card => (
          <div className="col-6 col-lg-3" key={card.label}>
            <Link to={card.to} className="text-decoration-none">
              <div className="card border-0 shadow-sm h-100" style={{ borderRadius: 14 }}>
                <div className="card-body d-flex align-items-center gap-3">
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    background: card.bg, color: card.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.35rem', flexShrink: 0,
                  }}>
                    <i className={`bi ${card.icon}`}></i>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#1a1a2e', lineHeight: 1 }}>
                      {loading ? '—' : card.value}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#6c757d', marginTop: 4 }}>{card.label}</div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* Recent Products */}
      <div className="card border-0 shadow-sm" style={{ borderRadius: 14 }}>
        <div className="card-header bg-white d-flex justify-content-between align-items-center py-3" style={{ borderRadius: '14px 14px 0 0' }}>
          <h5 className="mb-0 fw-bold" style={{ color: '#1a1a2e' }}>Recent Electronic Components</h5>
          <Link to="/admin/dashboard/product" className="btn btn-sm btn-outline-primary">View All →</Link>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-3">Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th className="text-end pe-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="text-center py-4 text-muted">Loading products…</td></tr>
                ) : recentProducts.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-4 text-muted">No products yet. Click "Add New Product" to start.</td></tr>
                ) : recentProducts.map(item => {
                  const finalPrice = Math.round(Number(item.actualPrice || 0) - (Number(item.actualPrice || 0) * Number(item.discount || 0) / 100))
                  return (
                    <tr key={item._id}>
                      <td className="ps-3">
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={getProductImg(item.images)}
                            alt={item.name}
                            style={{ width: 40, height: 40, objectFit: 'contain', background: '#fff', border: '1px solid #eee', borderRadius: 8, padding: 2 }}
                            onError={e => { e.currentTarget.style.display = 'none' }}
                          />
                          <div>
                            <div className="fw-semibold" style={{ fontSize: '0.88rem' }}>{item.name}</div>
                            <small className="text-muted">{item.brandName || 'Electronic Hub'}</small>
                          </div>
                        </div>
                      </td>
                      <td><span className="badge bg-light text-dark border">{item.category?.category || '—'}</span></td>
                      <td>
                        <span className="fw-bold text-primary">₹{finalPrice.toLocaleString('en-IN')}</span>
                        {Number(item.discount) > 0 && (
                          <small className="text-muted text-decoration-line-through ms-1">₹{Number(item.actualPrice).toLocaleString('en-IN')}</small>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${item.stockStatus === 'outOfStock' ? 'bg-danger' : 'bg-success'}`}>
                          {item.stockStatus === 'outOfStock' ? 'Out of Stock' : `${item.stock} pcs`}
                        </span>
                      </td>
                      <td className="text-end pe-3">
                        <Link to={`/admin/dashboard/addproduct/${item._id}`} className="btn btn-sm btn-outline-primary">
                          Edit
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminHome
