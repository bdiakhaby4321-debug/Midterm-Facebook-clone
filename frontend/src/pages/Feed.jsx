import { useState, useEffect } from 'react'
import API from '../api/axios'
import PostCard from '../components/PostCard'
import FriendRequests from '../components/FriendRequests'

export default function Feed() {
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    API.get('/posts')
      .then(({ data }) => setPosts(data))
      .finally(() => setLoading(false))
  }, [])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const handlePost = async (e) => {
    e.preventDefault()
    if (!content.trim() && !image) return
    setPosting(true)
    try {
      const formData = new FormData()
      formData.append('content', content)
      if (image) formData.append('image', image)

      const { data } = await API.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setPosts([data, ...posts])
      setContent('')
      setImage(null)
      setPreview('')
    } catch (err) {
      console.error(err)
    } finally {
      setPosting(false)
    }
  }

  const handleDelete = (id) => setPosts((prev) => prev.filter((p) => p._id !== id))

  return (
    <div className="page">
      <FriendRequests />

      {/* Create post */}
      <div className="card" style={{ marginBottom: '12px' }}>
        <form onSubmit={handlePost}>
          <textarea
            rows={3}
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{ resize: 'none', marginBottom: '10px', borderRadius: 8 }}
          />

          {/* Image preview */}
          {preview && (
            <div style={{ position: 'relative', marginBottom: '10px' }}>
              <img src={preview} alt="preview" style={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 8 }} />
              <button
                type="button"
                onClick={() => { setImage(null); setPreview('') }}
                style={{
                  position: 'absolute', top: 8, right: 8,
                  background: 'rgba(0,0,0,0.6)', color: '#fff',
                  border: 'none', borderRadius: '50%', width: 28, height: 28,
                  cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >×</button>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Image upload button */}
            <label style={{ cursor: 'pointer', color: 'var(--blue)', fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>🖼️ Photo</span>
              <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
            </label>

            <button type="submit" className="btn-primary" disabled={posting || (!content.trim() && !image)}>
              {posting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>

      {/* Posts */}
      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--muted)', padding: '32px' }}>Loading...</p>
      ) : posts.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--muted)', padding: '32px' }}>No posts yet. Be the first!</p>
      ) : (
        posts.map((post) => <PostCard key={post._id} post={post} onDelete={handleDelete} />)
      )}
    </div>
  )
}
