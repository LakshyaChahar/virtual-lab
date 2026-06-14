import { Router } from 'express'
import { Lab } from '../models/Lab.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const query = {}
    if (req.query.template === 'true') query.isTemplate = true
    if (req.query.tag) query.tags = req.query.tag

    const labs = await Lab.find(query)
      .select('name description tags isTemplate createdAt')
      .sort({ createdAt: -1 })
      .limit(50)

    res.json({ labs })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const lab = await Lab.findById(req.params.id)
    if (!lab) return res.status(404).json({ error: 'Lab not found' })
    res.json({ lab })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', async (req, res) => {
  try {
    const { name, description, tags, world, createdBy } = req.body
    const lab = new Lab({ name, description, tags, world, createdBy })
    await lab.save()
    res.status(201).json({ lab })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const lab = await Lab.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
    if (!lab) return res.status(404).json({ error: 'Lab not found' })
    res.json({ lab })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    await Lab.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router