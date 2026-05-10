import React, { useState, useEffect } from 'react'
import { getCart, updateCartItem, removeCartItem } from '../api/cart'
import { placeOrder } from '../api/orders'
import { useAuth } from '../App'
import { useNavigate } from 'react-router-dom'

export default function CartPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCheckout, setShowCheckout] = useState(false)
  const [step, setStep] = useState(1) // 1=address, 2=payment
  const [address, setAddress] = useState('')
  const [payMethod, setPayMethod] = useState('CARD') // CARD or COD
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' })
  const [placing, setPlacing] = useState(false)
  const [payError, setPayError] = useState('')
  const { setCartCount, showToast } = useAuth()
  const navigate = useNavigate()

  const fetchCart = async () => {
    try {
      const { data } = await getCart()
      setItems(data)
      setCartCount(data.reduce((s, i) => s + i.quantity, 0))
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchCart() }, [])

  const handleQuantity = async (id, qty) => {
    if (qty < 1) return handleRemove(id)
    await updateCartItem(id, qty)
    fetchCart()
  }

  const handleRemove = async (id) => {
    await removeCartItem(id)
    showToast('Item removed')
    fetchCart()
  }

  const total = items.reduce((s, i) => s + i.product.price * i.quantity, 0)

  const formatCard = (val) => {
    const v = val.replace(/\D/g, '').slice(0, 16)
    return v.replace(/(.{4})/g, '$1 ').trim()
  }

  const formatExpiry = (val) => {
    const v = val.replace(/\D/g, '').slice(0, 4)
    if (v.length > 2) return v.slice(0, 2) + '/' + v.slice(2)
    return v
  }

  const handlePlaceOrder = async () => {
    if (payMethod === 'CARD') {
      if (!card.name.trim() || !card.number.trim() || !card.expiry.trim() || !card.cvv.trim()) {
        setPayError('Please fill all card details')
        return
      }
    }
    setPayError('')
    setPlacing(true)
    try {
      await placeOrder({
        shippingAddress: address,
        paymentMethod: payMethod,
        cardNumber: payMethod === 'CARD' ? card.number.replace(/\s/g, '') : '',
        cardExpiry: payMethod === 'CARD' ? card.expiry : '',
        cardCvv: payMethod === 'CARD' ? card.cvv : '',
        cardName: payMethod === 'CARD' ? card.name : ''
      })
      showToast(payMethod === 'COD' ? 'Order confirmed! Pay on delivery 📦' : 'Payment successful! Order confirmed ✓')
      setShowCheckout(false)
      navigate('/orders')
    } catch (err) {
      setPayError(err.response?.data?.message || 'Order failed. Please try again.')
    } finally { setPlacing(false) }
  }

  const openCheckout = () => {
    setShowCheckout(true)
    setStep(1)
    setPayError('')
    setPayMethod('CARD')
  }

  if (loading) return <div className="loader"><div className="spinner" /></div>

  return (
    <div className="cart-page">
      <h1>Shopping Cart</h1>
      {items.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Add some products to get started</p>
          <button className="btn btn-primary" style={{marginTop:'1rem'}} onClick={() => navigate('/')}>Browse Products</button>
        </div>
      ) : (
        <>
          {items.map(item => (
            <div key={item.id} className="cart-item">
              <img src={item.product.imageUrl} alt={item.product.name} />
              <div className="cart-item-info">
                <h3>{item.product.name}</h3>
                <span className="price">${item.product.price.toFixed(2)}</span>
              </div>
              <div className="quantity-ctrl">
                <button onClick={() => handleQuantity(item.id, item.quantity - 1)}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => handleQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
              <span style={{fontWeight:700, minWidth:70, textAlign:'right'}}>${(item.product.price * item.quantity).toFixed(2)}</span>
              <button className="btn btn-danger btn-sm" onClick={() => handleRemove(item.id)}>✕</button>
            </div>
          ))}
          <div className="cart-summary">
            <div className="total"><span>Total</span><span>${total.toFixed(2)}</span></div>
            <button className="btn btn-primary" style={{width:'100%'}} onClick={openCheckout}>Proceed to Checkout</button>
          </div>
        </>
      )}

      {showCheckout && (
        <div className="modal-overlay" onClick={() => setShowCheckout(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{maxWidth: 480}}>

            {/* Step indicator */}
            <div className="checkout-steps">
              <div className={`checkout-step ${step >= 1 ? 'active' : ''}`}>
                <span className="step-num">1</span> Shipping
              </div>
              <div className="step-line"></div>
              <div className={`checkout-step ${step >= 2 ? 'active' : ''}`}>
                <span className="step-num">2</span> Payment
              </div>
            </div>

            {step === 1 && (
              <>
                <h2 style={{marginTop:'1.25rem'}}>📍 Shipping Address</h2>
                <div className="form-group" style={{marginTop:'1rem'}}>
                  <label className="form-label">Full Address</label>
                  <input className="form-input" placeholder="123 Main St, City, State, ZIP"
                    value={address} onChange={e => setAddress(e.target.value)} />
                </div>
                <button className="btn btn-primary" style={{width:'100%'}}
                  disabled={!address.trim()}
                  onClick={() => setStep(2)}>
                  Continue to Payment →
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <h2 style={{marginTop:'1.25rem'}}>Payment Method</h2>
                {payError && <div className="error-msg" style={{marginTop:'0.75rem'}}>{payError}</div>}

                {/* Payment method toggle */}
                <div className="pay-method-toggle" style={{display:'flex',gap:'0.75rem',margin:'1rem 0'}}>
                  <button
                    className={`pay-method-btn ${payMethod === 'CARD' ? 'active' : ''}`}
                    onClick={() => setPayMethod('CARD')}
                    style={{
                      flex:1, padding:'1rem', borderRadius:'var(--radius)', border: payMethod === 'CARD' ? '2px solid var(--accent)' : '1px solid var(--border)',
                      background: payMethod === 'CARD' ? 'rgba(108,99,255,0.08)' : 'var(--bg-elevated)', color:'var(--text-primary)',
                      cursor:'pointer', textAlign:'center', transition:'all 0.2s'
                    }}>
                    <div style={{fontSize:'1.5rem',marginBottom:'0.3rem'}}>💳</div>
                    <div style={{fontWeight:600,fontSize:'0.85rem'}}>Credit/Debit Card</div>
                    <div style={{fontSize:'0.72rem',color:'var(--text-muted)',marginTop:'0.2rem'}}>Pay now securely</div>
                  </button>
                  <button
                    className={`pay-method-btn ${payMethod === 'COD' ? 'active' : ''}`}
                    onClick={() => setPayMethod('COD')}
                    style={{
                      flex:1, padding:'1rem', borderRadius:'var(--radius)', border: payMethod === 'COD' ? '2px solid var(--success)' : '1px solid var(--border)',
                      background: payMethod === 'COD' ? 'rgba(46,204,113,0.08)' : 'var(--bg-elevated)', color:'var(--text-primary)',
                      cursor:'pointer', textAlign:'center', transition:'all 0.2s'
                    }}>
                    <div style={{fontSize:'1.5rem',marginBottom:'0.3rem'}}>💵</div>
                    <div style={{fontWeight:600,fontSize:'0.85rem'}}>Cash on Delivery</div>
                    <div style={{fontSize:'0.72rem',color:'var(--text-muted)',marginTop:'0.2rem'}}>Pay when delivered</div>
                  </button>
                </div>

                {/* Card form - only show for CARD */}
                {payMethod === 'CARD' && (
                  <>
                    <div className="payment-card">
                      <div className="card-preview">
                        <div className="card-chip"></div>
                        <div className="card-number">{card.number || '•••• •••• •••• ••••'}</div>
                        <div className="card-bottom">
                          <div><span className="card-label">CARDHOLDER</span><br/>{card.name || 'YOUR NAME'}</div>
                          <div><span className="card-label">EXPIRES</span><br/>{card.expiry || 'MM/YY'}</div>
                        </div>
                      </div>
                    </div>

                    <div className="form-group" style={{marginTop:'1rem'}}>
                      <label className="form-label">Cardholder Name</label>
                      <input className="form-input" placeholder="John Doe"
                        value={card.name} onChange={e => setCard({...card, name: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Card Number</label>
                      <input className="form-input" placeholder="4242 4242 4242 4242" maxLength={19}
                        value={card.number} onChange={e => setCard({...card, number: formatCard(e.target.value)})} />
                    </div>
                    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem'}}>
                      <div className="form-group">
                        <label className="form-label">Expiry</label>
                        <input className="form-input" placeholder="MM/YY" maxLength={5}
                          value={card.expiry} onChange={e => setCard({...card, expiry: formatExpiry(e.target.value)})} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">CVV</label>
                        <input className="form-input" placeholder="123" maxLength={4} type="password"
                          value={card.cvv} onChange={e => setCard({...card, cvv: e.target.value.replace(/\D/g,'').slice(0,4)})} />
                      </div>
                    </div>
                  </>
                )}

                {/* COD info */}
                {payMethod === 'COD' && (
                  <div style={{background:'rgba(46,204,113,0.06)',border:'1px solid rgba(46,204,113,0.2)',borderRadius:'var(--radius)',padding:'1.25rem',margin:'0.5rem 0'}}>
                    <div style={{display:'flex',alignItems:'center',gap:'0.5rem',marginBottom:'0.5rem'}}>
                      <span style={{fontSize:'1.2rem'}}>📦</span>
                      <span style={{fontWeight:600}}>Cash on Delivery</span>
                    </div>
                    <p style={{fontSize:'0.82rem',color:'var(--text-secondary)',margin:0}}>
                      Pay the delivery person when your order arrives. Please keep the exact amount ready.
                    </p>
                  </div>
                )}

                <div style={{display:'flex',justifyContent:'space-between',fontWeight:700,fontSize:'1.1rem',margin:'0.75rem 0 1rem',padding:'0.75rem',background:'rgba(108,99,255,0.08)',borderRadius:'var(--radius-sm)'}}>
                  <span>Total</span><span style={{color:'var(--accent)'}}>${total.toFixed(2)}</span>
                </div>

                <div style={{display:'flex',gap:'0.75rem'}}>
                  <button className="btn btn-secondary" style={{flex:1}} onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-primary" style={{flex:2}} disabled={placing} onClick={handlePlaceOrder}>
                    {placing ? '🔄 Processing...' : payMethod === 'COD' ? `📦 Place Order — $${total.toFixed(2)}` : `💳 Pay $${total.toFixed(2)}`}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
