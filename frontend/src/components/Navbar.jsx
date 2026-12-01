import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/ContextProvider'

export default function Navbar({ setQuery }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <nav className="bg-gray-800 p-4 text-white flex flex-wrap gap-3 justify-between items-center">
      <Link to="/" className="text-xl font-bold">🧠 NoteMind</Link>
      <input placeholder="Search notes or #tags..." className="bg-gray-600 px-4 py-2 rounded flex-1 min-w-40 max-w-md"
        onChange={(e) => setQuery(e.target.value)} />
      <div className="flex items-center gap-3">
        {!user ? (<>
          <Link to="/login" className="bg-blue-500 px-4 py-2 rounded">Login</Link>
          <Link to="/register" className="bg-blue-500 px-4 py-2 rounded">Sign up</Link>
        </>) : (<>
          <span>{user.name}</span>
          <button className="bg-red-500 px-4 py-2 rounded" onClick={() => { logout(); navigate('/login') }}>Logout</button>
        </>)}
      </div>
    </nav>
  )
}
