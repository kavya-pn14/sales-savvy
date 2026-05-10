import React, { useState, useEffect } from 'react'
import { getMyOrders } from '../api/orders'
import API from '../api/axiosConfig'
import { useAuth } from '../App'

const STEPS = ['CONFIRMED', 'SHIPPED', 'DELIVERED']

function TrackingTimeline({ status }) {
  if (['CANCELLED', 'RETURNED', 'PENDING', 'EXCHANGE'].includes(status)) return null
  const currentIdx = STEPS.indexOf(status)
  return (
    <div className="tracking-timeline">
      {STEPS.map((step, i) => (
        <React.Fragment key={step}>
          {i > 0 && <div className={`track-line ${i <= currentIdx ? 'completed' : ''}`} />}
          <div className={`track-step ${i < currentIdx ? 'completed' : ''} ${i === currentIdx ? 'current' : ''}`}>
            <div className="track-dot">{i < currentIdx ? '✓' : i === currentIdx ? '●' : '○'}</div>
            <span className="track-label">{step.charAt(0) + step.slice(1).toLowerCase()}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  )
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)
  const { showToast } = useAuth()

  const fetchOrders = async () => {
    try {
      const { data } = await getMyOrders()
      setOrders(data)
    } catch (e) { console.error('Fetch orders error:', e) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchOrders() }, [])

  const doCancel = async (orderId) => {
    setActionLoading(orderId)
    try {
      await API.put('/orders/' + orderId + '/cancel')
      showToast('Order cancelled successfully!')
      await fetchOrders()
    } catch (err) {
      console.error('Cancel error:', err)
      showToast(err.response?.data?.message || 'Failed to cancel')
    } finally { setActionLoading(null) }
  }

  const doReturn = async (orderId) => {
    setActionLoading(orderId)
    try {
      await API.put('/orders/' + orderId + '/return')
      showToast('Return initiated! Refund processing.')
      await fetchOrders()
    } catch (err) {
      console.error('Return error:', err)
      showToast(err.response?.data?.message || 'Failed to return')
    } finally { setActionLoading(null) }
  }

  const doExchange = async (orderId) => {
    setActionLoading(orderId)
    try {
      await API.put('/orders/' + orderId + '/exchange')
      showToast('Exchange initiated! Replacement coming.')
      await fetchOrders()
    } catch (err) {
      console.error('Exchange error:', err)
      showToast(err.response?.data?.message || 'Failed to exchange')
    } finally { setActionLoading(null) }
  }

  if (loading) return <div className="loader"><div className="spinner" /></div>

  return (
    <div className="orders-page">
      <h1>My Orders</h1>
      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📦</div>
          <h2>No orders yet</h2>
          <p>Start shopping to place your first order</p>
        </div>
      ) : (
        orders.map(order => {
          const isActing = actionLoading === order.id
          return (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div>
                  <h3>Order #{order.id}</h3>
                  <span style={{fontSize:'0.78rem',color:'var(--text-muted)'}}>
                    {new Date(order.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric', hour:'2-digit', minute:'2-digit' })}
                  </span>
                </div>
                <div style={{display:'flex', alignItems:'center', gap:'0.5rem', flexWrap:'wrap'}}>
                  <span className={`status-badge status-${order.status}`}>{order.status}</span>
                  {order.paymentStatus && (
                    <span className={`payment-badge payment-${order.paymentStatus}`}>
                      {order.paymentStatus}
                    </span>
                  )}
                </div>
              </div>

              {(order.paymentMethod || order.shippingAddress) && (
                <div style={{fontSize:'0.8rem',color:'var(--text-muted)',margin:'0.5rem 0'}}>
                  {order.paymentMethod && <span>💳 {order.paymentMethod}</span>}
                  {order.shippingAddress && <span> • 📍 {order.shippingAddress}</span>}
                </div>
              )}

              <TrackingTimeline status={order.status} />

              <button className="btn btn-sm btn-secondary" style={{marginTop:'0.5rem'}}
                onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}>
                {expandedId === order.id ? '▲ Hide Items' : '▼ View Items'}
              </button>

              {expandedId === order.id && (
                <ul className="order-items" style={{marginTop:'0.75rem'}}>
                  {order.orderItems?.map((item, i) => (
                    <li key={i}>
                      <span>{item.product?.name} × {item.quantity}</span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="order-total">Total: ${order.totalPrice?.toFixed(2)}</div>

              <div style={{display:'flex', gap:'0.5rem', flexWrap:'wrap', marginTop:'0.75rem'}}>
                {['PENDING', 'CONFIRMED', 'SHIPPED'].includes(order.status) && (
                  <button
                    disabled={isActing}
                    onClick={() => doCancel(order.id)}
                    style={{
                      padding:'0.5rem 1rem', borderRadius:'8px', border:'1px solid var(--danger)',
                      background:'rgba(231,76,60,0.1)', color:'var(--danger)',
                      cursor: isActing ? 'wait' : 'pointer', fontWeight:600, fontSize:'0.82rem'
                    }}>
                    {isActing ? '⏳ Cancelling...' : '✕ Cancel Order'}
                  </button>
                )}

                {order.status === 'DELIVERED' && (
                  <>
                    <button
                      disabled={isActing}
                      onClick={() => doReturn(order.id)}
                      style={{
                        padding:'0.5rem 1rem', borderRadius:'8px', border:'1px solid #f39c12',
                        background:'rgba(243,156,18,0.1)', color:'#f39c12',
                        cursor: isActing ? 'wait' : 'pointer', fontWeight:600, fontSize:'0.82rem'
                      }}>
                      {isActing ? '⏳ Processing...' : '↩ Return Order'}
                    </button>
                    <button
                      disabled={isActing}
                      onClick={() => doExchange(order.id)}
                      style={{
                        padding:'0.5rem 1rem', borderRadius:'8px', border:'1px solid #3498db',
                        background:'rgba(52,152,219,0.1)', color:'#3498db',
                        cursor: isActing ? 'wait' : 'pointer', fontWeight:600, fontSize:'0.82rem'
                      }}>
                      {isActing ? '⏳ Processing...' : '🔄 Exchange'}
                    </button>
                  </>
                )}

                {order.status === 'CANCELLED' && (
                  <span style={{fontSize:'0.82rem', color:'var(--danger)'}}>
                    ❌ Cancelled{order.paymentStatus === 'REFUNDED' ? ' — Refund processed' : ''}
                  </span>
                )}
                {order.status === 'RETURNED' && (
                  <span style={{fontSize:'0.82rem', color:'#9b59b6'}}>
                    ↩ Returned{order.paymentStatus === 'REFUNDED' ? ' — Refund issued' : ''}
                  </span>
                )}
                {order.status === 'EXCHANGE' && (
                  <span style={{fontSize:'0.82rem', color:'#3498db'}}>
                    🔄 Exchange in progress — replacement shipping soon
                  </span>
                )}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
