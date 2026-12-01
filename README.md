# 🧠 NoteMind — AI Notes App (MERN)

A full-stack notes app with secure authentication and AI features built for **Hindi / Hinglish / English** users.

## Features
- 🔐 JWT auth (bcrypt, rate-limited, validated), per-user notes with ownership checks
- 📝 Create / edit / delete / pin notes, tags, timestamps, instant search (`#tag` supported)
- 🎤 **Voice notes** in Hindi/Hinglish (Web Speech API)
- ✨ **AI clean-up**: rough or voice text → clean note with title, summary and tags
- 🤖 **Chat with your notes**: ask questions, answers come only from your own notes
- Works without an API key (smart offline fallback); add one for full AI

## Tech
React 19 · Vite · Tailwind 4 · Express 5 · MongoDB/Mongoose · JWT · gemini API

## Run locally
```bash
# 1) Backend
cd server && cp .env   # set JWT_SECRET, optional GEMINI_API_KEY
npm install && npm run dev
# 2) Frontend
cd frontend && cp .env
npm install && npm run dev
```
Needs MongoDB running locally or a MongoDB Atlas URI in `MONGO_URI`.

## API
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` `/login` | Auth |
| GET/POST/PUT/DELETE | `/api/note` | Notes (auth required, owner only) |
| POST | `/api/ai/enhance` | Clean text → title, summary, tags |
| POST | `/api/ai/ask` | Question answered from your notes |

## Deploy
Frontend → Vercel (`VITE_API_URL`), Backend → Render, DB → MongoDB Atlas.

## Roadmap
Semantic (embedding) search · note link graph · reminders from action items · PWA/offline
