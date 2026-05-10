import React, { useState, useEffect, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HomePage from './pages/HomePage'
import CartPage from './pages/CartPage'
import OrdersPage from './pages/OrdersPage'
import AdminPage from './pages/AdminPage'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

function App() {
  const [user, setUser] = useState(null)
  const [cartCount, setCartCount] = useState(0)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem('user')
    if (saved) setUser(JSON.parse(saved))
  }, [])

  const loginUser = (userData) => {
    localStorage.setItem('token', userData.token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logoutUser = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setCartCount(0)
  }

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <AuthContext.Provider value={{ user, loginUser, logoutUser, cartCount, setCartCount, showToast }}>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/" />} />
          <Route path="/cart" element={user ? <CartPage /> : <Navigate to="/login" />} />
          <Route path="/orders" element={user ? <OrdersPage /> : <Navigate to="/login" />} />
          <Route path="/admin" element={user?.role === 'ADMIN' ? <AdminPage /> : <Navigate to="/" />} />
        </Routes>
        {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
      </BrowserRouter>
    </AuthContext.Provider>
  )
}

function Navbar() {
  const { user, logoutUser, cartCount } = useAuth()
  const navigate = typeof window !== 'undefined' ? useNavigate() : null

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">🛒 <span>Sales Savvy</span></Link>
      <div className="navbar-links">
        <Link to="/">Products</Link>
        {user ? (
          <>
            <Link to="/cart" className="cart-badge">
              Cart {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </Link>
            <Link to="/orders">Orders</Link>
            {user.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
            <button onClick={() => { logoutUser(); navigate('/'); }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default App
