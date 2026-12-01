import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import api, { errMsg } from '../api'

export default function NoteModal({ closeModal, addNote, currentNote, editNote }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [summary, setSummary] = useState('')
  const [tags, setTags] = useState('')
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const rec = useRef(null)
  const [lang, setLang] = useState(localStorage.getItem('voiceLang') || 'en-IN')
  const changeLang = (v) => { setLang(v); localStorage.setItem('voiceLang', v) }

  useEffect(() => {
    if (!currentNote) return
    setTitle(currentNote.title); setDescription(currentNote.description)
    setSummary(currentNote.summary || ''); setTags((currentNote.tags || []).join(', '))
  }, [currentNote])

  const toggleVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return toast.error('Voice input is not supported in this browser. Use Chrome or Edge.')
    if (listening) { rec.current?.stop(); return }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((t) => t.stop())
    } catch (e) {
      return toast.error(e.name === 'NotFoundError'
        ? 'No microphone found. Plug in or enable a microphone.'
        : 'Microphone blocked. Click the lock icon next to the address bar, allow Microphone, then reload.')
    }
    const r = new SR()
    r.lang = lang; r.continuous = false; r.interimResults = false
    r.onresult = (e) => {
      const said = Array.from(e.results).map((x) => x[0].transcript).join(' ')
      setDescription((d) => (d ? d + ' ' : '') + said)
    }
    r.onend = () => setListening(false)
    r.onerror = (e) => {
      setListening(false)
      const why = {
        'not-allowed': 'Microphone permission denied. Allow it in the browser address bar.',
        'service-not-allowed': 'Speech service blocked. Use Chrome or Edge.',
        'audio-capture': 'No working microphone found.',
        'network': 'Speech recognition needs internet.',
        'language-not-supported': 'This language is not available for voice.',
        'no-speech': 'I did not hear anything. Try again closer to the mic.'
      }
      toast.error(why[e.error] || `Voice error: ${e.error}`)
    }
    rec.current = r; r.start(); setListening(true)
  }

  const enhance = async () => {
    if (!description.trim()) return toast.info('Write or speak something first')
    setBusy(true)
    try {
      const { data } = await api.post('/ai/enhance', { text: description })
      setTitle(data.title); setDescription(data.description); setSummary(data.summary); setTags(data.tags.join(', '))
      toast.success(data.aiPowered ? 'Note enhanced with AI' : 'Basic auto-tagging used (add API key for full AI)')
    } catch (e) { toast.error(errMsg(e)) } finally { setBusy(false) }
  }

  const submit = (e) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) return toast.error('Title and description are required')
    const payload = { title, description, summary, tags: tags.split(',') }
    currentNote ? editNote(currentNote._id, payload) : addNote(payload)
  }

  const input = 'border p-2 w-full mb-3 rounded'
  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center p-4">
      <div className="bg-white p-6 rounded-xl w-full max-w-lg max-h-[90vh] overflow-auto">
        <h2 className="text-xl font-bold mb-4">{currentNote ? 'Edit note' : 'New note'}</h2>
        <form onSubmit={submit}>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className={input} />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="5" className={input}
            placeholder="Type, or tap 🎤 and speak in your language" />
          <div className="flex flex-wrap gap-2 mb-3">
            <select value={lang} onChange={(e) => changeLang(e.target.value)} disabled={listening} className="border rounded px-2 py-2 bg-white text-sm">
              <option value="en-IN">English (India)</option>
              <option value="en-US">English (US)</option>
              <option value="hi-IN">हिन्दी Hindi</option>
              <option value="or-IN">ଓଡ଼ିଆ Odia</option>
              <option value="bn-IN">বাংলা Bengali</option>
              <option value="ta-IN">தமிழ் Tamil</option>
              <option value="te-IN">తెలుగు Telugu</option>
              <option value="mr-IN">मराठी Marathi</option>
              <option value="gu-IN">ગુજરાતી Gujarati</option>
              <option value="ur-IN">اردو Urdu</option>
            </select>
            <button type="button" onClick={toggleVoice} className={`px-3 py-2 rounded text-white ${listening ? 'bg-red-500 animate-pulse' : 'bg-gray-700'}`}>
              {listening ? '⏹ Stop' : '🎤 Speak'}
            </button>
            <button type="button" disabled={busy} onClick={enhance} className="px-3 py-2 rounded bg-purple-600 text-white disabled:opacity-50">
              {busy ? 'Thinking...' : '✨ AI: clean + title + tags'}
            </button>
          </div>
          {summary && <p className="text-xs text-teal-700 bg-teal-50 rounded p-2 mb-3">✨ {summary}</p>}
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="tags, comma separated" className={input} />
          <div className="flex gap-3">
            <button type="submit" className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700">{currentNote ? 'Update' : 'Save'}</button>
            <button type="button" onClick={closeModal} className="text-gray-500 px-4 py-2">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}