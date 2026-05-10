import React, { useState, useEffect } from 'react'
import { getProducts } from '../api/products'
import { addToCart } from '../api/cart'
import { useAuth } from '../App'
import { useNavigate } from 'react-router-dom'

const CATEGORIES = ['All', 'Electronics', 'Furniture', 'Kitchen', 'Sports', 'Fashion']

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [filtered, setFiltered] = useState([])
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const { user, setCartCount, showToast } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    getProducts().then(res => {
      setProducts(res.data)
      setFiltered(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    let result = products
    if (category !== 'All') result = result.filter(p => p.category === category)
    if (search) result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    setFiltered(result)
  }, [category, search, products])

  const handleAddToCart = async (productId) => {
    if (!user) return navigate('/login')
    try {
      await addToCart(productId, 1)
      setCartCount(prev => prev + 1)
      showToast('Added to cart!')
    } catch { showToast('Failed to add to cart', 'error') }
  }

  return (
    <>
      <section className="hero">
        <h1>Discover <span className="gradient">Premium Products</span><br/>Crafted For You</h1>
        <p>Browse our curated collection of high-quality electronics, fashion, furniture, and more at unbeatable prices.</p>
      </section>
      <section className="products-section">
        <div className="filters">
          {CATEGORIES.map(c => (
            <button key={c} className={`filter-btn ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
          <div className="search-bar">
            <input placeholder="🔍  Search products..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        {loading ? (
          <div className="loader"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="icon">📦</div><h2>No products found</h2><p>Try a different search or category</p></div>
        ) : (
          <div className="product-grid">
            {filtered.map(p => (
              <div key={p.id} className="card product-card">
                <div className="product-img">
                  <img src={p.imageUrl} alt={p.name} loading="lazy" />
                </div>
                <div className="product-info">
                  <span className="category">{p.category}</span>
                  <h3>{p.name}</h3>
                  <p className="desc">{p.description}</p>
                </div>
                <div className="product-footer">
                  <span className="price">${p.price.toFixed(2)}</span>
                  <button className="btn btn-primary btn-sm" onClick={() => handleAddToCart(p.id)}>Add to Cart</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
