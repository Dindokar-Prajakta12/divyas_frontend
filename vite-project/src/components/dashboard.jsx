import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000')
  .trim()
  .replace(/\/+$/, '')

function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/api/users/profile`, {
          method: 'GET',
          credentials: 'include',
        })

        const data = await response.json()

        if (response.status === 401) {
          localStorage.removeItem('user')
          localStorage.removeItem('token')
          if (!cancelled) {
            navigate('/login', {
              replace: true,
              state: { errorMessage: data.message || 'Session expired. Please login again.' },
            })
          }
          return
        }

        if (!response.ok) {
          if (!cancelled) {
            setError(data.message || 'Failed to load profile.')
          }
          return
        }

        if (!cancelled && data.user) {
          setUser(data.user)
          localStorage.setItem('user', JSON.stringify(data.user))
        }
      } catch {
        if (!cancelled) {
          setError('Unable to reach the server.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchProfile()

    return () => {
      cancelled = true
    }
  }, [navigate])

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/api/users/logout`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch {
      // Clear local session state even if server is unreachable
    } finally {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      navigate('/login', { replace: true })
    }
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">
            {user ? `Welcome back, ${user.name}` : 'Authenticated Workspace'}
          </p>
        </div>
        <button type="button" className="secondary-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="dashboard-card">
        <h2>Account Profile</h2>
        {loading ? (
          <p className="dashboard-status">Verifying session...</p>
        ) : error ? (
          <p className="form-message form-error" role="alert">
            {error}
          </p>
        ) : user ? (
          <dl className="profile-details">
            <div className="profile-row">
              <dt>User ID</dt>
              <dd>{user.id}</dd>
            </div>
            <div className="profile-row">
              <dt>Name</dt>
              <dd>{user.name}</dd>
            </div>
            <div className="profile-row">
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            {user.createdAt && (
              <div className="profile-row">
                <dt>Joined</dt>
                <dd>{new Date(user.createdAt).toLocaleDateString()}</dd>
              </div>
            )}
          </dl>
        ) : null}
      </section>
    </main>
  )
}

export default Dashboard
