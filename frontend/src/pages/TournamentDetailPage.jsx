import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { canManageTournament, formatDate } from '../utils/format.js'

export default function TournamentDetailPage() {
  // useParams reads the :id part of the URL /tournaments/:id
  const { id } = useParams()
  const { user } = useAuth()
  const [tournament, setTournament] = useState(null)
  const [error, setError] = useState('')

  // [id] means: run again whenever the id in the URL changes.
  useEffect(() => {
    apiRequest(`/tournaments/${id}`)
      .then((data) => setTournament(data.tournament)) // backend sends { tournament: {...} }
      .catch((err) => {
        // Use the status code we attached in apiRequest to pick a friendly message.
        if (err.status === 404) setError('This tournament does not exist.')
        else if (err.status === 400) setError('That is not a valid tournament id.')
        else setError(err.message)
      })
  }, [id])

  if (error) {
    return (
      <div>
        <p className="mb-2 text-red-600">{error}</p>
        <Link to="/tournaments" className="text-blue-600 hover:underline">Back to tournaments</Link>
      </div>
    )
  }
  if (!tournament) return <p>Loading…</p>

  return (
    <div>
      <Link to="/tournaments" className="text-sm text-blue-600 hover:underline">← All tournaments</Link>
      <div className="mt-2 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{tournament.title}</h1>
        {/* Only the creator (or an admin) sees the Edit button */}
        {canManageTournament(user, tournament) && (
          <Link to={`/tournaments/${id}/edit`}
            className="rounded-md border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100">
            Edit
          </Link>
        )}
      </div>
      <dl className="mt-4 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 rounded-lg border border-slate-200 bg-white p-4">
        <dt className="text-slate-500">Location</dt>
        <dd>{tournament.location}</dd>
        <dt className="text-slate-500">Dates</dt>
        <dd>{formatDate(tournament.start_date)} – {formatDate(tournament.end_date)}</dd>
        <dt className="text-slate-500">Status</dt>
        <dd className="capitalize">{tournament.status}</dd>
        <dt className="text-slate-500">Max players</dt>
        <dd>{tournament.max_players}</dd>
      </dl>
    </div>
  )
}
