import React, { useState, useEffect } from 'react'
import { getAdminStats, getAdminOrders, updateOrderStatus, getAdminUsers } from '../api/orders'
import { getProducts, createProduct, deleteProduct } from '../api/products'
import { useAuth } from '../App'

export default function AdminPage() {
  const [tab, setTab] = useState('stats')
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [users, setUsers] = useState([])
  const [products, setProducts] = useState([])
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [newProduct, setNewProduct] = useState({ name:'', description:'', price:'', stockQuantity:'', imageUrl:'', category:'Electronics' })
  const [loading, setLoading] = useState(true)
  const { showToast } = useAuth()

  useEffect(() => { loadData() }, [tab])

  const loadData = async () => {
    setLoading(true)
    try {
      if (tab === 'stats') { const r = await getAdminStats(); setStats(r.data) }
      if (tab === 'orders') { const r = await getAdminOrders(); setOrders(r.data) }
      if (tab === 'users') { const r = await getAdminUsers(); setUsers(r.data) }
      if (tab === 'products') { const r = await getProducts(); setProducts(r.data) }
    } catch {} finally { setLoading(false) }
  }

  const handleStatusChange = async (id, status) => {
    await updateOrderStatus(id, status)
    showToast('Status updated')
    loadData()
  }

  const handleAddProduct = async (e) => {
    e.preventDefault()
    try {
      await createProduct({ ...newProduct, price: parseFloat(newProduct.price), stockQuantity: parseInt(newProduct.stockQuantity) })
      showToast('Product added!')
      setShowAddProduct(false)
      setNewProduct({ name:'', description:'', price:'', stockQuantity:'', imageUrl:'', category:'Electronics' })
      loadData()
    } catch { showToast('Failed to add product', 'error') }
  }

  const handleDeleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return
    await deleteProduct(id)
    showToast('Product deleted')
    loadData()
  }

  return (
    <div className="admin-page">
      <h1>Admin Dashboard</h1>
      <div className="admin-tabs">
        {['stats','orders','products','users'].map(t => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <div className="loader"><div className="spinner" /></div> : (
        <>
          {tab === 'stats' && stats && (
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-value">${stats.totalRevenue?.toFixed(0)}</div><div className="stat-label">Total Revenue</div></div>
              <div className="stat-card"><div className="stat-value">{stats.totalOrders}</div><div className="stat-label">Total Orders</div></div>
              <div className="stat-card"><div className="stat-value">{stats.totalUsers}</div><div className="stat-label">Total Users</div></div>
              <div className="stat-card"><div className="stat-value">{stats.pendingOrders}</div><div className="stat-label">Pending Orders</div></div>
            </div>
          )}

          {tab === 'orders' && (
            <table className="admin-table">
              <thead><tr><th>ID</th><th>User</th><th>Total</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{o.user?.username || 'N/A'}</td>
                    <td>${o.totalPrice?.toFixed(2)}</td>
                    <td><span className={`status-badge status-${o.status}`}>{o.status}</span></td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>
                      <select className="status-select" value={o.status} onChange={e => handleStatusChange(o.id, e.target.value)}>
                        {['PENDING','CONFIRMED','SHIPPED','DELIVERED','CANCELLED'].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'products' && (
            <>
              <button className="btn btn-primary" style={{marginBottom:'1rem'}} onClick={() => setShowAddProduct(!showAddProduct)}>
                {showAddProduct ? 'Cancel' : '+ Add Product'}
              </button>
              {showAddProduct && (
                <form onSubmit={handleAddProduct} style={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'1.5rem',marginBottom:'1.5rem'}}>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
                    <div className="form-group"><label className="form-label">Name</label><input className="form-input" required value={newProduct.name} onChange={e => setNewProduct({...newProduct, name:e.target.value})} /></div>
                    <div className="form-group"><label className="form-label">Category</label>
                      <select className="form-input" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category:e.target.value})}>
                        {['Electronics','Furniture','Kitchen','Sports','Fashion'].map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="form-group"><label className="form-label">Price</label><input className="form-input" type="number" step="0.01" required value={newProduct.price} onChange={e => setNewProduct({...newProduct, price:e.target.value})} /></div>
                    <div className="form-group"><label className="form-label">Stock</label><input className="form-input" type="number" required value={newProduct.stockQuantity} onChange={e => setNewProduct({...newProduct, stockQuantity:e.target.value})} /></div>
                  </div>
                  <div className="form-group"><label className="form-label">Image URL</label><input className="form-input" value={newProduct.imageUrl} onChange={e => setNewProduct({...newProduct, imageUrl:e.target.value})} /></div>
                  <div className="form-group"><label className="form-label">Description</label><input className="form-input" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description:e.target.value})} /></div>
                  <button className="btn btn-primary">Save Product</button>
                </form>
              )}
              <table className="admin-table">
                <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Action</th></tr></thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id}>
                      <td>{p.id}</td><td>{p.name}</td><td>{p.category}</td>
                      <td>${p.price?.toFixed(2)}</td><td>{p.stockQuantity}</td>
                      <td><button className="btn btn-danger btn-sm" onClick={() => handleDeleteProduct(p.id)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {tab === 'users' && (
            <table className="admin-table">
              <thead><tr><th>ID</th><th>Username</th><th>Email</th><th>Role</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}><td>{u.id}</td><td>{u.username}</td><td>{u.email}</td><td><span className={`status-badge ${u.role==='ADMIN'?'status-DELIVERED':'status-CONFIRMED'}`}>{u.role}</span></td></tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  )
}
