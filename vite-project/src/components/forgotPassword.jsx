import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000')
  .trim()
  .replace(/\/+$/, '')

function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1) // 1: send OTP, 2: verify OTP, 3: update password
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSendOtp = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/users/forgot-password`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Failed to send OTP.')
        return
      }

      setSuccess(data.message || 'OTP sent to your email successfully.')
      setStep(2)
    } catch {
      setError('Unable to reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/users/verify-otp`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'OTP verification failed.')
        return
      }

      setSuccess(data.message || 'OTP verified successfully.')
      setOtp('')
      setStep(3)
    } catch {
      setError('Unable to reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/users/update-password`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, newPassword }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Failed to update password.')
        return
      }

      navigate('/login', {
        replace: true,
        state: {
          successMessage: data.message || 'Password updated successfully. Please login.',
        },
      })
    } catch {
      setError('Unable to reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="register-page">
      <section className="register-card">
        <h1>Reset Password</h1>
        <p className="register-subtitle">
          {step === 1 && 'Enter your registered email to receive an OTP.'}
          {step === 2 && `Enter the 6-digit OTP sent to ${email}.`}
          {step === 3 && 'Enter your new password.'}
        </p>

        {step === 1 && (
          <form className="register-form" onSubmit={handleSendOtp}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="form-message form-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="register-button" disabled={loading}>
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form className="register-form" onSubmit={handleVerifyOtp}>
            <div className="form-group">
              <label htmlFor="otp">OTP</label>
              <input
                id="otp"
                name="otp"
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="form-message form-error" role="alert">
                {error}
              </p>
            )}

            {success && (
              <p className="form-message form-success" role="status">
                {success}
              </p>
            )}

            <button type="submit" className="register-button" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <button
              type="button"
              className="secondary-button"
              disabled={loading}
              onClick={() => {
                setError('')
                setSuccess('')
                setOtp('')
                setStep(1)
              }}
            >
              Change Email / Resend OTP
            </button>
          </form>
        )}

        {step === 3 && (
          <form className="register-form" onSubmit={handleUpdatePassword}>
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                placeholder="Enter your new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="form-message form-error" role="alert">
                {error}
              </p>
            )}

            {success && (
              <p className="form-message form-success" role="status">
                {success}
              </p>
            )}

            <button type="submit" className="register-button" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        <p className="auth-switch">
          Remembered your password? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  )
}

export default ForgotPassword
