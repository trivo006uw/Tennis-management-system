import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const linkClass = 'text-sm text-slate-600 hover:text-slate-900'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const canManage = user && ['organizer', 'admin'].includes(user.role)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center gap-6 px-6 py-3">
        <Link to="/tournaments" className="font-semibold">
          Tennis Manager
        </Link>
        <Link to="/tournaments" className={linkClass}>
          Tournaments
        </Link>
        {/* Only organizers and admins see this link */}
        {canManage && (
          <Link to="/tournaments/new" className={linkClass}>
            New tournament
          </Link>
        )}

        <div className="ml-auto flex items-center gap-4">
          {/* Show different links depending on whether someone is logged in */}
          {user ? (
            <>
              <span className="text-sm text-slate-700">
                {user.username} <span className="text-slate-400">({user.role})</span>
              </span>
              <button onClick={handleLogout} className={linkClass}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={linkClass}>Login</Link>
              <Link to="/register" className={linkClass}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
