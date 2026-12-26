import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../api.js'
import FormField from '../components/FormField.jsx'

// Turn the backend's error message into something friendlier.
// The backend's messages come from tournamentController.createTournament.
function friendlyError(err) {
  if (err.status === 401) return 'Your session has expired. Please log in again.'
  if (err.status === 403) return 'Only organizers and admins can create tournaments.'
  if (err.status === 409) return 'A tournament with this title, location and start date already exists.'
  if (err.message === 'invalid date range') return 'The end date must be after the start date.'
  if (err.message === 'invalid max player') return 'Max players must be a whole number above 0.'
  return err.message
}

export default function CreateTournamentPage() {
  const [form, setForm] = useState({
    title: '',
    location: '',
    start_date: '',
    end_date: '',
    max_players: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const data = await apiRequest('/tournaments', {
        method: 'POST',
        body: {
          ...form,
          // Inputs always give strings, but the backend checks
          // Number.isInteger(max_players), so "16" would be rejected. Convert it.
          max_players: Number(form.max_players),
        },
      })
      // Backend sends { tournament: {...} } with the new id: go to its page.
      navigate(`/tournaments/${data.tournament.id}`)
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-4 text-2xl font-bold">New tournament</h1>
      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <FormField label="Title" name="title" value={form.title} onChange={handleChange}
          maxLength={100} required />
        <FormField label="Location" name="location" value={form.location} onChange={handleChange}
          maxLength={150} required />

        <div className="grid grid-cols-2 gap-4">
          {/* type="date" gives a string like "2027-03-01", which Postgres accepts as a timestamp */}
          <FormField label="Start date" name="start_date" type="date" value={form.start_date}
            onChange={handleChange} required />
          {/* min stops the date picker offering days before the start date */}
          <FormField label="End date" name="end_date" type="date" value={form.end_date}
            onChange={handleChange} min={form.start_date || undefined} required />
        </div>

        <FormField label="Max players" name="max_players" type="number" min={1} step={1}
          value={form.max_players} onChange={handleChange} required />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={submitting}
            className="rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-700 disabled:opacity-50">
            {submitting ? 'Creating…' : 'Create tournament'}
          </button>
          <button type="button" onClick={() => navigate('/tournaments')}
            className="rounded-md border border-slate-300 px-4 py-2 hover:bg-slate-100">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
