import { useEffect, useState, createContext, useContext } from 'react'
import api from '../api'

const authContext = createContext()

export default function ContextProvider({ children }) {
  const [user, setUser] = useState(null)
  const login = (u) => setUser(u)
  const logout = () => { localStorage.removeItem('token'); setUser(null) }

  useEffect(() => {
    if (!localStorage.getItem('token')) return
    api.get('/auth/verify')
      .then((r) => setUser(r.data.user))
      .catch(() => logout())
  }, [])

  return <authContext.Provider value={{ user, login, logout }}>{children}</authContext.Provider>
}
export const useAuth = () => useContext(authContext)
