import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const Product = () => {
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [deleting, setDeleting] = useState(null)

    const handleFetch = async () => {
        setLoading(true)
        try {
            const res = await axios.get('/api/product')
            setData(res.data.data || [])
        } catch (er) {
            console.error(er)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        handleFetch()
    }, [])

    const handleDelete = async (item) => {
        if (!window.confirm(`Delete "${item.name}" permanently from the store?`)) return
        setDeleting(item._id)
        try {
            const res = await axios.delete(`/api/product/${item._id}`)
            alert(res.data.msg || 'Product deleted')
            setData(prev => prev.filter(p => p._id !== item._id))
        } catch {
            alert('Sorry, could not delete product. Try again.')
        } finally {
            setDeleting(null)
        }
    }

    const getProductImg = (img) => {
        if (!img) return ''
        if (img.startsWith('http')) return img
        return `/api/product/${encodeURIComponent(img.replace(/\\/g, '/').split('/').pop())}`
    }

    const q = search.trim().toLowerCase()
    const filtered = data.filter(item =>
        !q || [item.name, item.brandName, item.category?.category, item.tag]
            .some(v => (v || '').toLowerCase().includes(q))
    )

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h2 className="fw-bold mb-1" style={{ color: '#1a1a2e' }}>Product Management</h2>
                    <p className="text-muted mb-0" style={{ fontSize: '0.88rem' }}>
                        {data.length} active electronic components listed on the store.
                    </p>
                </div>
                <Link to='/admin/dashboard/addproduct' className="btn btn-primary fw-semibold">
                    <i className="bi bi-plus-circle me-1"></i> Add New Product
                </Link>
            </div>

            <div className="card border-0 shadow-sm" style={{ borderRadius: 14 }}>
                <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2" style={{ borderRadius: '14px 14px 0 0' }}>
                    <input
                        type="text"
                        className="form-control"
                        style={{ maxWidth: 340 }}
                        placeholder="Search by name, brand, or category…"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <span className="text-muted small">Showing {filtered.length} of {data.length}</span>
                </div>

                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="ps-3">#</th>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>MRP</th>
                                    <th>Discount</th>
                                    <th>Selling Price</th>
                                    <th>Stock</th>
                                    <th className="text-end pe-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={8} className="text-center py-4 text-muted">Loading products…</td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan={8} className="text-center py-4 text-muted">No matching products found.</td></tr>
                                ) : filtered.map((item, i) => {
                                    const mrp = Number(item.actualPrice || 0)
                                    const disc = Number(item.discount || 0)
                                    const finalPrice = Math.round(mrp - (mrp * disc / 100))
                                    return (
                                        <tr key={item._id} style={{ opacity: deleting === item._id ? 0.5 : 1 }}>
                                            <td className="ps-3 text-muted">{i + 1}</td>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    <img
                                                        src={getProductImg(item.images)}
                                                        alt={item.name}
                                                        style={{ width: 46, height: 46, objectFit: 'contain', background: '#fff', border: '1px solid #e9ecef', borderRadius: 8, padding: 3, flexShrink: 0 }}
                                                        onError={e => { e.currentTarget.style.display = 'none' }}
                                                    />
                                                    <div>
                                                        <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>{item.name}</div>
                                                        <small className="text-muted">
                                                            {item.brandName || 'Electronic Hub'}
                                                            {item.tag && <span className="badge bg-warning-subtle text-dark ms-2">{item.tag}</span>}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td><span className="badge bg-light text-dark border">{item.category?.category || '—'}</span></td>
                                            <td>₹{mrp.toLocaleString('en-IN')}</td>
                                            <td>{disc > 0 ? <span className="badge bg-success-subtle text-success">{disc}% OFF</span> : '—'}</td>
                                            <td className="fw-bold text-primary">₹{finalPrice.toLocaleString('en-IN')}</td>
                                            <td>
                                                <span className={`badge ${item.stockStatus === 'outOfStock' ? 'bg-danger' : 'bg-success'}`}>
                                                    {item.stockStatus === 'outOfStock' ? 'Out of Stock' : `${item.stock} pcs`}
                                                </span>
                                            </td>
                                            <td className="text-end pe-3 text-nowrap">
                                                <Link to={`/product/${item._id}`} target="_blank" className="btn btn-sm btn-outline-secondary me-1" title="View on Store">
                                                    <i className="bi bi-eye"></i>
                                                </Link>
                                                <Link to={`/admin/dashboard/addproduct/${item._id}`} className="btn btn-sm btn-outline-primary me-1">
                                                    <i className="bi bi-pencil-square me-1"></i>Edit
                                                </Link>
                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    disabled={deleting === item._id}
                                                    onClick={() => handleDelete(item)}
                                                >
                                                    <i className="bi bi-trash me-1"></i>Delete
                                                </button>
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

export default Product
