import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { registerSocketEvents } from './socket/roomEngine.js'
import labsRouter from './routes/labs.js'
import roomsRouter from './routes/rooms.js'

dotenv.config()

const app = express()
const server = createServer(app)

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  }
})

app.use(cors({ origin: process.env.CORS_ORIGIN }))
app.use(express.json({ limit: '2mb' }))

app.use('/api/labs', labsRouter)
app.use('/api/rooms', roomsRouter)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() })
})

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`)
  registerSocketEvents(socket, io)
})

const PORT = process.env.PORT || 3001

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected')
    server.listen(PORT, () => {
      console.log(`VIRTUAL-LAB server running on port ${PORT}`)
    })
  })
  .catch(err => {
    console.error('MongoDB connection failed:', err.message)
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT} (no DB)`)
    })
  })