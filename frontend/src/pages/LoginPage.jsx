import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import FormField from '../components/FormField.jsx'

export default function LoginPage() {
  // "Controlled inputs": React state is the single source of truth for each field.
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()
  // AuthContext sends { expired: true } here when a token runs out.
  const sessionExpired = useLocation().state?.expired

  async function handleSubmit(e) {
    e.preventDefault() // stop the browser's default full-page form submit
    setError('')
    setSubmitting(true)
    try {
      const data = await apiRequest('/users/login', {
        method: 'POST',
        body: { email, password },
      })
      login(data.user) // backend sends { user: { token, id, name, username, email, role } }
      navigate('/tournaments')
    } catch (err) {
      setError(err.status === 401 ? 'Wrong email or password.' : err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-4 text-2xl font-bold">Login</h1>
      {sessionExpired && (
        <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          Your session expired. Please log in again.
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <FormField label="Email" type="email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <FormField label="Password" type="password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={submitting}
          className="w-full rounded-md bg-slate-900 py-2 text-white hover:bg-slate-700 disabled:opacity-50">
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
        <p className="text-center text-sm text-slate-600">
          No account? <Link to="/register" className="text-blue-600 hover:underline">Register</Link>
        </p>
      </form>
    </div>
  )
}
