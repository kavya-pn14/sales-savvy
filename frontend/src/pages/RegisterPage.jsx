import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register, sendRegistrationOtp } from '../api/auth'
import { useAuth } from '../App'

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'USER', otp: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1) // 1 = fill details, 2 = verify OTP (customers only)
  const [countdown, setCountdown] = useState(0)
  const { loginUser } = useAuth()
  const navigate = useNavigate()
  const otpInputRef = useRef(null)

  const isAdmin = form.role === 'ADMIN'
  const emailPlaceholder = isAdmin ? 'you@salessavvy.com' : 'you@gmail.com'

  // Countdown timer for resend button
  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  // Focus OTP input when step 2 is reached
  useEffect(() => {
    if (step === 2 && otpInputRef.current) {
      otpInputRef.current.focus()
    }
  }, [step])

  // Clear email when role changes (since domain requirement changes)
  const handleRoleChange = (newRole) => {
    setForm({ ...form, role: newRole, email: '', otp: '' })
    setStep(1)
    setError('')
  }

  const validateEmailDomain = () => {
    const email = form.email.toLowerCase()
    if (form.role === 'ADMIN' && !email.endsWith('@salessavvy.com')) {
      setError('Admin accounts must use an @salessavvy.com email')
      return false
    }
    if (form.role === 'USER' && !email.endsWith('@gmail.com')) {
      setError('Customer accounts must use a @gmail.com email')
      return false
    }
    return true
  }

  // Admin: direct registration (no OTP)
  const handleAdminRegister = async (e) => {
    e.preventDefault()
    if (!form.email || !form.username || !form.password) {
      setError('Please fill in all fields')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (!validateEmailDomain()) return
    setError('')
    setLoading(true)
    try {
      const { data } = await register({ ...form, otp: undefined })
      loginUser(data)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  // Customer Step 1: Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault()
    if (!form.email || !form.username || !form.password) {
      setError('Please fill in all fields')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (!validateEmailDomain()) return
    setError('')
    setLoading(true)
    try {
      await sendRegistrationOtp(form.email)
      setStep(2)
      setCountdown(60)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (countdown > 0) return
    setError('')
    setLoading(true)
    try {
      await sendRegistrationOtp(form.email)
      setCountdown(60)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP')
    } finally {
      setLoading(false)
    }
  }

  // Customer Step 2: Verify OTP & Register
  const handleVerifyAndRegister = async (e) => {
    e.preventDefault()
    if (!form.otp || form.otp.length !== 6) {
      setError('Please enter the 6-digit OTP')
      return
    }
    setError('')
    setLoading(true)
    try {
      const { data } = await register(form)
      loginUser(data)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create account</h1>
        <p className="subtitle">Join Sales Savvy today</p>

        {/* Step indicator — only show for customers */}
        {!isAdmin && (
          <div className="reg-steps">
            <div className={`reg-step ${step >= 1 ? 'active' : ''}`}>
              <span className="reg-step-num">1</span>
              <span className="reg-step-label">Details</span>
            </div>
            <div className="reg-step-line"></div>
            <div className={`reg-step ${step >= 2 ? 'active' : ''}`}>
              <span className="reg-step-num">2</span>
              <span className="reg-step-label">Verify Email</span>
            </div>
          </div>
        )}

        {error && <div className="error-msg">{error}</div>}

        {/* ─── Step 1: Details Form (both roles) ─── */}
        {step === 1 && (
          <form onSubmit={isAdmin ? handleAdminRegister : handleSendOtp}>
            <div className="form-group">
              <label className="form-label">Register as</label>
              <div className="role-toggle">
                <button
                  type="button"
                  className={`role-option ${form.role === 'USER' ? 'active' : ''}`}
                  onClick={() => handleRoleChange('USER')}
                >
                  🛍️ Customer
                </button>
                <button
                  type="button"
                  className={`role-option ${form.role === 'ADMIN' ? 'active' : ''}`}
                  onClick={() => handleRoleChange('ADMIN')}
                >
                  🔧 Admin
                </button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input className="form-input" type="text" placeholder="johndoe" required
                value={form.username} onChange={e => setForm({...form, username: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder={emailPlaceholder} required
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              <span className="form-hint">
                {isAdmin
                  ? '🔒 Admin accounts require @salessavvy.com email'
                  : '📧 Customer accounts require @gmail.com email'}
              </span>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="Min 6 characters" required minLength={6}
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
            </div>
            <button className="btn btn-primary" disabled={loading}>
              {loading
                ? (isAdmin ? 'Creating account...' : 'Sending OTP...')
                : (isAdmin ? 'Create Admin Account' : 'Send Verification Code')}
            </button>
          </form>
        )}

        {/* ─── Step 2: OTP Verification (customers only) ─── */}
        {step === 2 && !isAdmin && (
          <form onSubmit={handleVerifyAndRegister}>
            <div className="otp-verify-section">
              <div className="otp-icon">📧</div>
              <p className="otp-info">
                We sent a verification code to<br />
                <strong>{form.email}</strong>
              </p>
              <p className="otp-hint">Check your inbox (and spam folder) for the code</p>

              <div className="form-group">
                <label className="form-label">Enter 6-digit OTP</label>
                <input
                  ref={otpInputRef}
                  className="form-input otp-input"
                  type="text"
                  placeholder="000000"
                  maxLength={6}
                  required
                  value={form.otp}
                  onChange={e => setForm({...form, otp: e.target.value.replace(/\D/g, '').slice(0, 6)})}
                />
              </div>

              <button className="btn btn-primary" disabled={loading || form.otp.length !== 6}>
                {loading ? 'Verifying...' : 'Verify & Create Account'}
              </button>

              <div className="otp-actions">
                <button
                  type="button"
                  className="btn-link"
                  onClick={handleResendOtp}
                  disabled={countdown > 0}
                >
                  {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
                </button>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => { setStep(1); setError('') }}
                >
                  ← Change details
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign In</Link>
        </div>
      </div>
    </div>
  )
}
