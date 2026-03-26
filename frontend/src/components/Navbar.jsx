import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav style={{
      background: '#fff',
      borderBottom: '1px solid var(--border)',
      padding: '0 24px',
      height: '56px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: 'var(--shadow)',
    }}>
      <Link to="/feed" style={{ fontSize: '24px', fontWeight: 800, color: 'var(--blue)' }}>
        Boubsbook
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {user?.role === 'admin' && (
          <Link to="/admin">
            <button className="btn-ghost" style={{ fontSize: '13px', padding: '6px 12px' }}>
              Admin
            </button>
          </Link>
        )}
        <Link to={`/profile/${user?.id}`}>
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt="avatar"
              style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', cursor: 'pointer' }}
            />
          ) : (
            <div className="avatar" style={{ width: 36, height: 36, fontSize: 14, cursor: 'pointer' }}>
              {user?.username?.[0]?.toUpperCase()}
            </div>
          )}
        </Link>
        <button className="btn-ghost" onClick={handleLogout} style={{ fontSize: '13px', padding: '6px 12px' }}>
          Logout
        </button>
      </div>
    </nav>
  )
}
