import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import './db/db.js'
import auth from './routes/auth.js'
import notes from './routes/note.js'
import ai from './routes/ai.js'

const app = express()
app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '100kb' }))
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }), auth)
app.use('/api/note', notes)
app.use('/api/ai', rateLimit({ windowMs: 60 * 1000, max: 20 }), ai)
app.get('/api/health', (_, res) => res.json({ ok: true }))
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ success: false, message: 'Internal server error' })
})
app.listen(process.env.PORT || 3000, () => console.log('Server running'))
