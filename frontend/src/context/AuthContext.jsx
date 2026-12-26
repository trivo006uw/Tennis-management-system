import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TOKEN_KEY, setUnauthorizedHandler } from '../api.js'

const USER_KEY = 'user'

// A context lets any component read the logged-in user without passing
// props down through every level of the tree.
const AuthContext = createContext(null)

// Read the saved user once, when the app first loads, so a page refresh
// keeps you logged in.
function loadSavedUser() {
  try {
    const saved = localStorage.getItem(USER_KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  // Passing a function to useState runs it only on the first render.
  const [user, setUser] = useState(loadSavedUser)

  // Called by LoginPage with the backend's response: { token, id, name, username, email, role }
  function login({ token, ...userInfo }) {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(userInfo))
    setUser(userInfo)
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  // useNavigate works here because AuthProvider sits inside <BrowserRouter> (main.jsx).
  const navigate = useNavigate()

  // When any request finds the token has expired: log out and go to login.
  // The `state` lets LoginPage explain why you were sent there.
  // The cleanup function (return) removes the handler if this provider unmounts.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      setUser(null)
      navigate('/login', { state: { expired: true } })
    })
    return () => setUnauthorizedHandler(null)
  }, [navigate])

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook: components call useAuth() instead of useContext(AuthContext).
// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return context
}
