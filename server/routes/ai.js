import express from 'express'
import Note from '../models/Note.js'
import auth from '../middleware/middleware.js'

const router = express.Router()
router.use(auth)

async function gemini(system, user, json = false) {
  const key = process.env.GEMINI_API_KEY
  if (!key) return null
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 2048, ...(json && { responseMimeType: 'application/json' }) }
    })
  })
  if (!r.ok) {
    console.error('Gemini error', r.status, (await r.text()).slice(0, 300))
    throw new Error('AI request failed')
  }
  const d = await r.json()
  return d.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || null
}

const STOP = new Set('the a an and or of to in is it for on with that this i me my we you are was be at as by from have has not but so if then they what'.split(' '))
const words = (t) => t.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter((w) => w.length > 2 && !STOP.has(w)) || []

// Offline fallback so the app still works without an API key
function fallback(text) {
  const freq = {}
  words(text).forEach((w) => (freq[w] = (freq[w] || 0) + 1))
  const tags = Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, 4)
  const sentences = text.split(/(?<=[.!?।])\s+/)
  return { title: text.split(/\s+/).slice(0, 7).join(' '), description: text, summary: sentences.slice(0, 2).join(' '), tags }
}

// Hindi / Hinglish / English text -> clean note with title, summary and tags
router.post('/enhance', async (req, res) => {
  const text = String(req.body.text || '').slice(0, 8000).trim()
  if (!text) return res.status(400).json({ success: false, message: 'Text is required' })
  let out
  try {
    const raw = await gemini(
      'You turn rough notes (English, Hindi or Hinglish, possibly from voice dictation) into a clean note. Reply with ONLY JSON: {"title": string (max 8 words), "description": clean English rewrite keeping all facts, "summary": one sentence, "tags": 2-4 lowercase single-word tags}.',
      text,true)
    out = raw ? JSON.parse(raw.replace(/```json|```/g, '').trim()) : fallback(text)
  } catch { out = fallback(text) }
  res.json({ success: true, ...out, aiPowered: !!process.env.GEMINI_API_KEY })
})

// Chat with your own notes (RAG-style: only this user's notes are used)
router.post('/ask', async (req, res) => {
  const q = String(req.body.question || '').slice(0, 500).trim()
  if (!q) return res.status(400).json({ success: false, message: 'Question is required' })
  const notes = await Note.find({ userId: req.user.id }).sort({ updatedAt: -1 }).limit(60)
  const qw = new Set(words(q))
  const ranked = notes.map((n) => ({ n, s: words(`${n.title} ${n.description} ${n.tags.join(' ')}`).filter((w) => qw.has(w)).length }))
    .sort((a, b) => b.s - a.s).slice(0, 8).map((x) => x.n)
  if (!ranked.length) return res.json({ success: true, answer: 'You have no notes yet.', sources: [] })
  let answer
  try {
    answer = await gemini(
      'Answer the question using ONLY the notes provided. If the notes do not contain the answer, say so. Be brief. The question may be in Hindi, Hinglish or English; answer in the same language.',
      `NOTES:\n${ranked.map((n, i) => `[${i + 1}] ${n.title}: ${n.description}`).join('\n')}\n\nQUESTION: ${q}`)
  } catch { answer = null }
  answer ||= `Most relevant notes: ${ranked.slice(0, 3).map((n) => n.title).join(', ')}. (Add an ANTHROPIC_API_KEY for full answers.)`
  res.json({ success: true, answer, sources: ranked.slice(0, 3).map((n) => ({ id: n._id, title: n.title })) })
})
export default router
