import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Wrap a page in this to restrict who can see it:
//
//   <ProtectedRoute roles={['organizer', 'admin']}><CreateTournamentPage /></ProtectedRoute>
//
// This only hides the page in the browser. The real security is still the
// backend's authenticateToken + authorizeRole middleware: never rely on the UI alone.
export default function ProtectedRoute({ roles, children }) {
  const { user } = useAuth()

  // Not logged in at all → go to the login page.
  if (!user) return <Navigate to="/login" replace />

  // Logged in, but the wrong role → explain instead of showing the page.
  if (roles && !roles.includes(user.role)) {
    return <p className="text-red-600">You don't have permission to view this page.</p>
  }

  return children
}
