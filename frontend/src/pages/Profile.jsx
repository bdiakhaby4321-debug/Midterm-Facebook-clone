import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'
import PostCard from '../components/PostCard'

export default function Profile() {
  const { id } = useParams()
  const { user: currentUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ username: '', bio: '' })
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [saving, setSaving] = useState(false)
  const [friendStatus, setFriendStatus] = useState(null)

  const isOwn = currentUser?.id === id

  useEffect(() => {
    setLoading(true)
    API.get(`/users/${id}`)
      .then(({ data }) => {
        setProfile(data.user)
        setPosts(data.posts)
        setForm({ username: data.user.username, bio: data.user.bio })
        setAvatarPreview(data.user.avatar || '')
        const isFriend = data.user.friends?.some(f => f._id === currentUser?.id)
        setFriendStatus(isFriend ? 'friends' : null)
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const formData = new FormData()
      formData.append('username', form.username)
      formData.append('bio', form.bio)
      if (avatarFile) formData.append('avatar', avatarFile)

      const { data } = await API.put(`/users/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setProfile(data)
      setAvatarPreview(data.avatar || '')
      setAvatarFile(null)
      setEditing(false)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleAddFriend = async () => {
    try {
      await API.post(`/friends/request/${id}`)
      setFriendStatus('pending')
    } catch (err) {
      alert(err.response?.data?.message || 'Error sending request')
    }
  }

  const handleDelete = (postId) => setPosts((prev) => prev.filter((p) => p._id !== postId))

  if (loading) return <p style={{ textAlign: 'center', padding: '48px', color: 'var(--muted)' }}>Loading...</p>
  if (!profile) return <p style={{ textAlign: 'center', padding: '48px', color: 'var(--muted)' }}>User not found</p>

  return (
    <div className="page">
      <div className="card" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>

          {/* Avatar */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="avatar"
                style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <div className="avatar" style={{ width: 72, height: 72, fontSize: 28 }}>
                {profile.username?.[0]?.toUpperCase()}
              </div>
            )}
            {/* Camera icon overlay when editing */}
            {editing && (
              <label style={{
                position: 'absolute', bottom: 0, right: 0,
                background: 'var(--blue)', color: '#fff',
                borderRadius: '50%', width: 24, height: 24,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: 12,
              }}>
                📷
                <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
              </label>
            )}
          </div>

          <div style={{ flex: 1 }}>
            {editing ? (
              <input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                style={{ marginBottom: '8px', fontWeight: 700, fontSize: '18px' }}
              />
            ) : (
              <h2 style={{ fontSize: '22px', fontWeight: 700 }}>{profile.username}</h2>
            )}
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>
              {profile.friends?.length || 0} friends
            </p>
          </div>
        </div>

        {editing ? (
          <textarea
            rows={2}
            placeholder="Write a bio..."
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            style={{ marginBottom: '10px', resize: 'none' }}
          />
        ) : (
          <p style={{ color: 'var(--muted)', marginBottom: '16px', fontSize: '14px' }}>
            {profile.bio || 'No bio yet.'}
          </p>
        )}

        <div style={{ display: 'flex', gap: '8px' }}>
          {isOwn ? (
            editing ? (
              <>
                <button className="btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button className="btn-ghost" onClick={() => { setEditing(false); setAvatarPreview(profile.avatar || '') }}>
                  Cancel
                </button>
              </>
            ) : (
              <button className="btn-ghost" onClick={() => setEditing(true)}>Edit profile</button>
            )
          ) : (
            <button
              className={friendStatus === 'friends' ? 'btn-ghost' : 'btn-primary'}
              onClick={handleAddFriend}
              disabled={!!friendStatus}
            >
              {friendStatus === 'friends' ? '✓ Friends' : friendStatus === 'pending' ? 'Request sent' : '+ Add friend'}
            </button>
          )}
        </div>
      </div>

      <h3 style={{ marginBottom: '12px', fontSize: '16px', fontWeight: 700 }}>Posts</h3>
      {posts.length === 0 ? (
        <p style={{ color: 'var(--muted)', textAlign: 'center', padding: '24px' }}>No posts yet.</p>
      ) : (
        posts.map((post) => <PostCard key={post._id} post={post} onDelete={handleDelete} />)
      )}
    </div>
  )
}
