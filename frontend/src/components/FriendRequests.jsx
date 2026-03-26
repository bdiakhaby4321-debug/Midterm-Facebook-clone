import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import API from '../api/axios'

export default function FriendRequests() {
  const [requests, setRequests] = useState([])

  useEffect(() => {
    API.get('/friends/requests').then(({ data }) => setRequests(data))
  }, [])

  const handle = async (id, action) => {
    await API.put(`/friends/${action}/${id}`)
    setRequests((prev) => prev.filter((r) => r._id !== id))
  }

  if (!requests.length) return null

  return (
    <div className="card" style={{ marginBottom: '12px' }}>
      <h3 style={{ marginBottom: '12px', fontSize: '16px' }}>Friend Requests ({requests.length})</h3>
      {requests.map((r) => (
        <div key={r._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <Link to={`/profile/${r.sender._id}`} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="avatar" style={{ width: 36, height: 36 }}>
              {r.sender.username?.[0]?.toUpperCase()}
            </div>
            <span style={{ fontWeight: 600, fontSize: '14px' }}>{r.sender.username}</span>
          </Link>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="btn-primary" onClick={() => handle(r._id, 'accept')} style={{ fontSize: '13px', padding: '5px 12px' }}>
              Accept
            </button>
            <button className="btn-ghost" onClick={() => handle(r._id, 'reject')} style={{ fontSize: '13px', padding: '5px 12px' }}>
              Decline
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
