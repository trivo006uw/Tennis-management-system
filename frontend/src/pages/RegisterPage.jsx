import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import FormField from '../components/FormField.jsx'

export default function RegisterPage() {
  // One state object for all fields, instead of four separate useState calls.
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  // One change handler for every input: the input's `name` says which field to update.
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await apiRequest('/users/register', { method: 'POST', body: form })

      // Register doesn't return a token, so log in right away with the same details.
      const data = await apiRequest('/users/login', {
        method: 'POST',
        body: { email: form.email, password: form.password },
      })
      login(data.user)
      navigate('/tournaments')
    } catch (err) {
      // 400 = validation (e.g. short password), 409 = email/username taken.
      // The backend's message already explains which, so show it as-is.
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-4 text-2xl font-bold">Register</h1>
      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <FormField label="Name" name="name" value={form.name} onChange={handleChange} required />
        <FormField label="Username" name="username" value={form.username} onChange={handleChange}
          minLength={3} maxLength={30} required />
        <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
        <FormField label="Password" name="password" type="password" value={form.password} onChange={handleChange}
          minLength={8} required />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={submitting}
          className="w-full rounded-md bg-slate-900 py-2 text-white hover:bg-slate-700 disabled:opacity-50">
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
        <p className="text-center text-sm text-slate-600">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Log in</Link>
        </p>
      </form>
    </div>
  )
}
