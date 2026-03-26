import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      return setError('Passwords do not match')
    }
    setLoading(true)
    try {
      await register(form.username, form.email, form.password)
      navigate('/feed')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
      padding: '24px',
    }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        <h1 style={{ textAlign: 'center', color: 'var(--blue)', fontSize: '40px', fontWeight: 800, marginBottom: '8px' }}>
          Boubsbook
        </h1>
        <p style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: '24px' }}>
          Create a new account — it's free!
        </p>

        <div className="card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {error && (
              <div style={{ background: '#fff3f3', color: '#fa3e3e', padding: '10px', borderRadius: 6, fontSize: '14px' }}>
                {error}
              </div>
            )}
            <input
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Confirm password"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              required
            />
            <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '12px', fontSize: '17px' }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <hr style={{ margin: '16px 0', borderColor: 'var(--border)' }} />

          <div style={{ textAlign: 'center' }}>
            <Link to="/login" style={{ color: 'var(--blue)', fontWeight: 600, fontSize: '14px' }}>
              Already have an account? Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
