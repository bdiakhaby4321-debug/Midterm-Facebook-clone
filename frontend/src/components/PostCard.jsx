import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'

const Avatar = ({ user, size = 40 }) => {
  if (user?.avatar) {
    return <img src={user.avatar} alt="avatar" style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
  }
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {user?.username?.[0]?.toUpperCase()}
    </div>
  )
}

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth()
  const [likes, setLikes] = useState(post.likes.length)
  const [liked, setLiked] = useState(post.likes.includes(user?.id))
  const [comments, setComments] = useState(post.comments || [])
  const [commentText, setCommentText] = useState('')
  const [showComments, setShowComments] = useState(false)

  const handleLike = async () => {
    try {
      const { data } = await API.put(`/posts/${post._id}/like`)
      setLikes(data.likes)
      setLiked(data.liked)
    } catch (err) { console.error(err) }
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    try {
      const { data } = await API.post(`/posts/${post._id}/comments`, { content: commentText })
      setComments(data)
      setCommentText('')
    } catch (err) { console.error(err) }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return
    try {
      await API.delete(`/posts/${post._id}`)
      onDelete(post._id)
    } catch (err) { console.error(err) }
  }

  const isOwner = user?.id === post.author?._id || user?.role === 'admin'

  return (
    <div className="card" style={{ marginBottom: '12px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <Link to={`/profile/${post.author?._id}`} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Avatar user={post.author} size={40} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '14px' }}>{post.author?.username}</div>
            <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
              {new Date(post.createdAt).toLocaleDateString()}
            </div>
          </div>
        </Link>
        {isOwner && (
          <button className="btn-danger" onClick={handleDelete} style={{ fontSize: '12px', padding: '4px 10px' }}>
            Delete
          </button>
        )}
      </div>

      {/* Content */}
      <p style={{ marginBottom: '12px', lineHeight: 1.5 }}>{post.content}</p>
      {post.image && (
        <img src={post.image} alt="post" style={{ width: '100%', borderRadius: 6, marginBottom: '12px', maxHeight: 400, objectFit: 'cover' }} />
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
        <button className={liked ? 'btn-primary' : 'btn-ghost'} onClick={handleLike} style={{ fontSize: '13px', padding: '6px 14px' }}>
          👍 {likes}
        </button>
        <button className="btn-ghost" onClick={() => setShowComments(!showComments)} style={{ fontSize: '13px', padding: '6px 14px' }}>
          💬 {comments.length}
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div style={{ marginTop: '12px' }}>
          {comments.map((c) => (
            <div key={c._id} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <Avatar user={c.author} size={28} />
              <div style={{ background: 'var(--bg)', borderRadius: 12, padding: '6px 12px', fontSize: '14px' }}>
                <span style={{ fontWeight: 600 }}>{c.author?.username} </span>
                {c.content}
              </div>
            </div>
          ))}
          <form onSubmit={handleComment} style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              style={{ borderRadius: 20 }}
            />
            <button type="submit" className="btn-primary" style={{ padding: '8px 14px', whiteSpace: 'nowrap' }}>
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
