import express from 'express'
import Note from '../models/Note.js'
import auth from '../middleware/middleware.js'

const router = express.Router()
router.use(auth)
const pick = (b) => ({
  title: b.title, description: b.description, summary: b.summary,
  tags: Array.isArray(b.tags) ? b.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 8) : undefined,
  pinned: b.pinned
})
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))

router.get('/', async (req, res) => {
  const notes = await Note.find({ userId: req.user.id }).sort({ pinned: -1, updatedAt: -1 })
  res.json({ success: true, notes })
})

router.post('/add', async (req, res) => {
  const data = clean(pick(req.body))
  if (!data.title?.trim() || !data.description?.trim())
    return res.status(400).json({ success: false, message: 'Title and description are required' })
  const note = await Note.create({ ...data, userId: req.user.id })
  res.status(201).json({ success: true, note })
})

// Ownership enforced: the userId filter means you can only touch your own notes
router.put('/:id', async (req, res) => {
  const note = await Note.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, clean(pick(req.body)), { new: true, runValidators: true })
  if (!note) return res.status(404).json({ success: false, message: 'Note not found' })
  res.json({ success: true, note })
})

router.delete('/:id', async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user.id })
  if (!note) return res.status(404).json({ success: false, message: 'Note not found' })
  res.json({ success: true })
})
export default router
