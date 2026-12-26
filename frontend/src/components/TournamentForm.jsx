import { useState } from 'react'
import FormField from './FormField.jsx'

// Shared by CreateTournamentPage and EditTournamentPage.
// The pages decide WHAT happens on submit (POST vs PATCH); this component only
// owns the inputs, the "submitting" state and showing errors.
//
// Props:
//   initialValues  { title, location, start_date, end_date, max_players } as strings
//   onSubmit       async (values) => { ... }   throw an Error to show a message
//   submitLabel    text on the button, e.g. "Create tournament"
//   onCancel       called when Cancel is clicked

// Turn backend errors into friendlier messages.
// The backend's messages come from tournamentController (create and update).
function friendlyError(err) {
  if (err.status === 401) return 'Your session has expired. Please log in again.'
  if (err.status === 403) return "You don't have permission to do this."
  if (err.status === 404) return 'This tournament no longer exists.'
  if (err.status === 409) return 'A tournament with this title, location and start date already exists.'
  if (['invalid date range', 'INVALID_DATE_RANGE'].includes(err.message)) {
    return 'The end date must be after the start date.'
  }
  if (['invalid max player', 'INVALID_MAX_PLAYER_RANGE'].includes(err.message)) {
    return 'Max players must be a whole number above 0.'
  }
  return err.message
}

export default function TournamentForm({ initialValues, onSubmit, submitLabel, onCancel }) {
  // useState only uses initialValues on the FIRST render. That's why the edit page
  // waits until the tournament has loaded before rendering this form.
  const [form, setForm] = useState(initialValues)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await onSubmit(form)
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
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
          {submitting ? 'Saving…' : submitLabel}
        </button>
        <button type="button" onClick={onCancel}
          className="rounded-md border border-slate-300 px-4 py-2 hover:bg-slate-100">
          Cancel
        </button>
      </div>
    </form>
  )
}
