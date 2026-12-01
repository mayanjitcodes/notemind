import { useState, useEffect, useMemo } from 'react'
import { toast } from 'react-toastify'
import Navbar from '../components/Navbar'
import NoteModal from '../components/NoteModal'
import NoteCard from '../components/NoteCard'
import api, { errMsg } from '../api'
import { useAuth } from '../context/ContextProvider'

export default function Home() {
  const { user } = useAuth()
  const [notes, setNotes] = useState([])
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(null)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(null)

  const fetchNotes = async () => {
    setLoading(true)
    try { setNotes((await api.get('/note')).data.notes) }
    catch (e) { toast.error(errMsg(e)) }
    finally { setLoading(false) }
  }
  useEffect(() => { user ? fetchNotes() : setNotes([]) }, [user])

  const shown = useMemo(() => {
    const q = query.toLowerCase().replace(/^#/, '')
    return notes.filter((n) => `${n.title} ${n.description} ${n.summary} ${n.tags.join(' ')}`.toLowerCase().includes(q))
  }, [notes, query])

  const close = () => { setOpen(false); setCurrent(null) }
  const run = async (fn, ok) => {
    try { await fn(); toast.success(ok); fetchNotes(); close() } catch (e) { toast.error(errMsg(e)) }
  }
  const addNote = (p) => run(() => api.post('/note/add', p), 'Note saved')
  const editNote = (id, p) => run(() => api.put(`/note/${id}`, p), 'Note updated')
  const deleteNote = (id) => confirm('Delete this note?') && run(() => api.delete(`/note/${id}`), 'Note deleted')
  const togglePin = (n) => run(() => api.put(`/note/${n._id}`, { pinned: !n.pinned }), n.pinned ? 'Unpinned' : 'Pinned')

  const ask = async (e) => {
    e.preventDefault()
    if (!question.trim()) return
    setAnswer({ text: 'Thinking...' })
    try { const { data } = await api.post('/ai/ask', { question }); setAnswer({ text: data.answer, sources: data.sources }) }
    catch (err) { setAnswer(null); toast.error(errMsg(err)) }
  }

  return (
    <div className="bg-gray-100 min-h-screen">
      <Navbar setQuery={setQuery} />
      {user && (
        <form onSubmit={ask} className="px-8 pt-4 max-w-3xl mx-auto">
          <div className="flex gap-2">
            <input value={question} onChange={(e) => setQuestion(e.target.value)} className="flex-1 border rounded px-4 py-2"
              placeholder="🤖 Ask your notes: e.g. 'exam kab hai?' or 'what are my pending tasks?'" />
            <button className="bg-purple-600 text-white px-4 rounded">Ask</button>
          </div>
          {answer && (
            <div className="bg-white border-l-4 border-purple-500 rounded p-3 mt-2 text-sm">
              <p className="whitespace-pre-wrap">{answer.text}</p>
              {answer.sources?.length > 0 && <p className="text-xs text-gray-400 mt-1">Sources: {answer.sources.map((s) => s.title).join(' · ')}</p>}
            </div>
          )}
        </form>
      )}
      <div className="px-8 py-4 gap-4 grid grid-cols-1 md:grid-cols-3">
        {loading ? <p className="col-span-3 text-center text-gray-500">Loading...</p>
          : shown.length ? shown.map((n) => (
            <NoteCard key={n._id} note={n} onEdit={(x) => { setCurrent(x); setOpen(true) }} deleteNote={deleteNote} togglePin={togglePin} onTag={setQuery} />))
          : <p className="text-gray-500 col-span-3 text-center">{user ? 'No notes found. Create your first note!' : 'Please log in to view and create your notes.'}</p>}
      </div>
      {user && <button onClick={() => setOpen(true)} className="fixed right-4 bottom-4 text-3xl bg-teal-600 text-white p-4 rounded-full shadow-lg hover:bg-teal-700">+</button>}
      {open && <NoteModal closeModal={close} addNote={addNote} currentNote={current} editNote={editNote} />}
    </div>
  )
}
