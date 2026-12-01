import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export default async function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').split(' ')[1]
    if (!token) return res.status(401).json({ success: false, message: 'Please log in first' })
    const { id } = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(id)
    if (!user) return res.status(401).json({ success: false, message: 'No user found' })
    req.user = { name: user.name, id: user._id }
    next()
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token, please login again' })
  }
}
