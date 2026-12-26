import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import TournamentForm from '../components/TournamentForm.jsx'
import { canManageTournament, toDateInput } from '../utils/format.js'

// Convert a tournament from the API into the string values the form uses.
function toFormValues(tournament) {
  return {
    title: tournament.title,
    location: tournament.location,
    start_date: toDateInput(tournament.start_date),
    end_date: toDateInput(tournament.end_date),
    max_players: String(tournament.max_players),
  }
}

export default function EditTournamentPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tournament, setTournament] = useState(null)
  const [error, setError] = useState('')

  // Step 1: load the current tournament so we can pre-fill the form.
  useEffect(() => {
    apiRequest(`/tournaments/${id}`)
      .then((data) => setTournament(data.tournament))
      .catch((err) => setError(err.status === 404 ? 'This tournament does not exist.' : err.message))
  }, [id])

  if (error) return <p className="text-red-600">{error}</p>
  if (!tournament) return <p>Loading…</p>

  // ProtectedRoute already checked the role; this checks ownership.
  if (!canManageTournament(user, tournament)) {
    return <p className="text-red-600">You can only edit tournaments you created.</p>
  }

  const original = toFormValues(tournament)

  // Step 2: send ONLY the fields that changed. The backend's validateFields
  // rejects an empty update, so tell the user if nothing changed.
  async function saveChanges(values) {
    const changes = {}
    for (const field of Object.keys(values)) {
      if (values[field] !== original[field]) {
        changes[field] = values[field]
      }
    }
    if (Object.keys(changes).length === 0) {
      throw new Error('Nothing has changed yet.')
    }
    if (changes.max_players !== undefined) {
      changes.max_players = Number(changes.max_players) // same string → number fix as create
    }

    await apiRequest(`/tournaments/${id}`, { method: 'PATCH', body: changes })
    navigate(`/tournaments/${id}`)
  }

  return (
    <div className="mx-auto max-w-lg">
      <Link to={`/tournaments/${id}`} className="text-sm text-blue-600 hover:underline">← Back</Link>
      <h1 className="mb-4 mt-2 text-2xl font-bold">Edit tournament</h1>
      {/* Only rendered after loading, so the form starts with the real values */}
      <TournamentForm
        initialValues={original}
        onSubmit={saveChanges}
        submitLabel="Save changes"
        onCancel={() => navigate(`/tournaments/${id}`)}
      />
    </div>
  )
}
