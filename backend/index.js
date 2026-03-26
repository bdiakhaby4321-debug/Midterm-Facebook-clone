import express from 'express'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import cors from 'cors'

import authRoutes from './routes/auth.js'
import postRoutes from './routes/posts.js'
import friendRoutes from './routes/friends.js'
import adminRoutes from './routes/admin.js'
import userRoutes from './routes/users.js'

dotenv.config()

const app = express()

app.use(express.json())
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))

app.use('/api/auth', authRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/friends', friendRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/users', userRoutes)

app.get('/', (req, res) => res.send('Boubsbook API running'))

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT || 5000}`)
    )
  })
  .catch((err) => console.error('MongoDB connection error:', err))
