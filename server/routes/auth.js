import express from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import auth from '../middleware/middleware.js'

const router = express.Router()
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e || '')

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body
  if (!name?.trim() || !emailOk(email) || (password || '').length < 6)
    return res.status(400).json({ success: false, message: 'Valid name, email and a password of 6+ characters are required' })
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(409).json({ success: false, message: 'Account already exists' })
  await User.create({ name: name.trim(), email: email.toLowerCase(), password: await bcrypt.hash(password, 10) })
  res.status(201).json({ success: true, message: 'Account created successfully' })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  const user = emailOk(email) ? await User.findOne({ email: email.toLowerCase() }) : null
  if (!user || !(await bcrypt.compare(password || '', user.password)))
    return res.status(401).json({ success: false, message: 'Invalid email or password' })
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '5h' })
  res.json({ success: true, token, user: { name: user.name } })
})

router.get('/verify', auth, (req, res) => res.json({ success: true, user: req.user }))
export default router
