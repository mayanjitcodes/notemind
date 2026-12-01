import { FaEdit, FaTrash, FaThumbtack } from 'react-icons/fa'

export default function NoteCard({ note, onEdit, deleteNote, togglePin, onTag }) {
  return (
    <div className="bg-white p-4 rounded shadow flex flex-col">
      <div className="flex justify-between items-start gap-2">
        <h2 className="text-xl font-bold text-gray-800">{note.title}</h2>
        <button title="Pin" onClick={() => togglePin(note)} className={note.pinned ? 'text-teal-600' : 'text-gray-300 hover:text-gray-500'}><FaThumbtack /></button>
      </div>
      {note.summary && <p className="text-xs text-teal-700 bg-teal-50 rounded px-2 py-1 mt-2">✨ {note.summary}</p>}
      <p className="text-gray-600 mt-2 whitespace-pre-wrap flex-1">{note.description}</p>
      <div className="flex flex-wrap gap-1 mt-3">
        {note.tags?.map((t) => <button key={t} onClick={() => onTag(t)} className="text-xs bg-gray-100 hover:bg-gray-200 rounded-full px-2 py-0.5">#{t}</button>)}
      </div>
      <div className="flex justify-between items-center mt-3">
        <span className="text-xs text-gray-400">{new Date(note.updatedAt).toLocaleDateString()}</span>
        <div className="space-x-3">
          <button className="text-blue-500 hover:text-blue-700" onClick={() => onEdit(note)}><FaEdit /></button>
          <button className="text-red-500 hover:text-red-700" onClick={() => deleteNote(note._id)}><FaTrash /></button>
        </div>
      </div>
    </div>
  )
}
