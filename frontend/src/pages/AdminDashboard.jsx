import { useState, useEffect } from 'react'
import API from '../api/axios'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [tab, setTab] = useState('users')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([API.get('/admin/stats'), API.get('/admin/users')])
      .then(([statsRes, usersRes]) => {
        setStats(statsRes.data)
        setUsers(usersRes.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return
    await API.delete(`/admin/users/${id}`)
    setUsers((prev) => prev.filter((u) => u._id !== id))
    setStats((s) => ({ ...s, totalUsers: s.totalUsers - 1 }))
  }

  const handleRoleChange = async (id, role) => {
    const { data } = await API.put(`/admin/users/${id}/role`, { role })
    setUsers((prev) => prev.map((u) => u._id === id ? { ...u, role: data.role } : u))
  }

  return (
    <div className="page-wide">
      <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '20px' }}>Admin Dashboard</h1>

      {/* Stats */}
      {stats && (
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          {[
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Total Posts', value: stats.totalPosts },
          ].map(({ label, value }) => (
            <div key={label} className="card" style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--blue)' }}>{value}</div>
              <div style={{ color: 'var(--muted)', fontSize: '14px' }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button
          className={tab === 'users' ? 'btn-primary' : 'btn-ghost'}
          onClick={() => setTab('users')}
        >
          Users
        </button>
      </div>

      {/* Users table */}
      {loading ? (
        <p style={{ textAlign: 'center', padding: '32px', color: 'var(--muted)' }}>Loading...</p>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
                {['User', 'Email', 'Role', 'Joined', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', color: 'var(--muted)', fontWeight: 600 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="avatar" style={{ width: 32, height: 32, fontSize: 13 }}>
                        {u.username?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, fontSize: '14px' }}>{u.username}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--muted)' }}>{u.email}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      style={{
                        border: '1px solid var(--border)',
                        borderRadius: 6,
                        padding: '4px 8px',
                        fontSize: '13px',
                        background: u.role === 'admin' ? '#e7f3ff' : '#f0f2f5',
                        color: u.role === 'admin' ? 'var(--blue)' : 'var(--text)',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--muted)' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button
                      className="btn-danger"
                      onClick={() => handleDelete(u._id)}
                      style={{ fontSize: '12px', padding: '4px 10px' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
