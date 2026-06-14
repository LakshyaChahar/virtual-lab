import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'

const router = Router()

router.post('/create', (req, res) => {
  const roomId = uuidv4().substring(0, 8).toUpperCase()
  res.json({ roomId })
})

export default router