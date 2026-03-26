import express from 'express'
import User from '../models/User.js'
import Post from '../models/Post.js'
import { protect } from '../middleware/authMiddleware.js'
import { uploadAvatar } from '../middleware/uploadMiddleware.js'

const router = express.Router()

// GET /api/users/:id — get profile
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('friends', 'username avatar')
    if (!user) return res.status(404).json({ message: 'User not found' })
    const posts = await Post.find({ author: req.params.id })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })
    res.json({ user, posts })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PUT /api/users/:id — update profile + optional avatar upload
router.put('/:id', protect, uploadAvatar.single('avatar'), async (req, res) => {
  try {
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: 'Cannot edit another user\'s profile' })
    }
    const { username, bio } = req.body
    const avatar = req.file?.path || req.body.avatar

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { username, bio, ...(avatar && { avatar }) },
      { new: true }
    ).select('-password')
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/users?search=name
router.get('/', protect, async (req, res) => {
  try {
    const { search } = req.query
    const query = search ? { username: { $regex: search, $options: 'i' } } : {}
    const users = await User.find(query).select('username avatar bio').limit(20)
    res.json(users)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
