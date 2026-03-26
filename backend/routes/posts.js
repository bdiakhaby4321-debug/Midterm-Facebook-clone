import express from 'express'
import Post from '../models/Post.js'
import { protect } from '../middleware/authMiddleware.js'
import { uploadPostImage } from '../middleware/uploadMiddleware.js'

const router = express.Router()

// GET /api/posts — news feed
router.get('/', protect, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'username avatar')
      .populate('comments.author', 'username avatar')
      .sort({ createdAt: -1 })
    res.json(posts)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/posts — create post (with optional image)
router.post('/', protect, uploadPostImage.single('image'), async (req, res) => {
  try {
    const { content } = req.body
    const image = req.file?.path || ''
    const post = await Post.create({ author: req.user.id, content, image })
    await post.populate('author', 'username avatar')
    res.status(201).json(post)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// DELETE /api/posts/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found' })
    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' })
    }
    await post.deleteOne()
    res.json({ message: 'Post deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PUT /api/posts/:id/like
router.put('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found' })
    const liked = post.likes.includes(req.user.id)
    if (liked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user.id)
    } else {
      post.likes.push(req.user.id)
    }
    await post.save()
    res.json({ likes: post.likes.length, liked: !liked })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/posts/:id/comments
router.post('/:id/comments', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found' })
    post.comments.push({ author: req.user.id, content: req.body.content })
    await post.save()
    await post.populate('comments.author', 'username avatar')
    res.status(201).json(post.comments)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
