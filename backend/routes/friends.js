import express from 'express'
import FriendRequest from '../models/FriendRequest.js'
import User from '../models/User.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// POST /api/friends/request/:id — send friend request
router.post('/request/:id', protect, async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'Cannot add yourself' })
    }
    const existing = await FriendRequest.findOne({
      sender: req.user.id, receiver: req.params.id
    })
    if (existing) return res.status(400).json({ message: 'Request already sent' })

    const request = await FriendRequest.create({
      sender: req.user.id,
      receiver: req.params.id,
    })
    res.status(201).json(request)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/friends/requests — get incoming pending requests
router.get('/requests', protect, async (req, res) => {
  try {
    const requests = await FriendRequest.find({
      receiver: req.user.id, status: 'pending'
    }).populate('sender', 'username avatar')
    res.json(requests)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PUT /api/friends/accept/:id — accept request
router.put('/accept/:id', protect, async (req, res) => {
  try {
    const request = await FriendRequest.findById(req.params.id)
    if (!request || request.receiver.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not allowed' })
    }
    request.status = 'accepted'
    await request.save()

    // Add each other as friends
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { friends: request.sender } })
    await User.findByIdAndUpdate(request.sender, { $addToSet: { friends: req.user.id } })

    res.json({ message: 'Friend request accepted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PUT /api/friends/reject/:id — reject request
router.put('/reject/:id', protect, async (req, res) => {
  try {
    const request = await FriendRequest.findById(req.params.id)
    if (!request || request.receiver.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not allowed' })
    }
    request.status = 'rejected'
    await request.save()
    res.json({ message: 'Friend request rejected' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
