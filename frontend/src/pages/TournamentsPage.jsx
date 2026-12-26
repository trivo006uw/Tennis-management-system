import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { formatDate } from '../utils/format.js'

export default function TournamentsPage() {
  // Three pieces of state cover every request: the data, loading, and error.
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // useEffect runs after the component appears on screen.
  // The empty [] means "run once", not on every re-render.
  // (In development, StrictMode runs it twice on purpose. That's expected.)
  useEffect(() => {
    apiRequest('/tournaments')
      .then((data) => setTournaments(data.tournaments)) // backend sends { tournaments: [...] }
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Loading tournaments…</p>
  if (error) return <p className="text-red-600">Error: {error}</p>

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Tournaments</h1>

      {tournaments.length === 0 ? (
        <p className="text-slate-500">No tournaments yet.</p>
      ) : (
        <ul className="space-y-3">
          {/* Every item in a list needs a unique `key` so React can track it */}
          {tournaments.map((t) => (
            <li key={t.id}>
              <Link
                to={`/tournaments/${t.id}`}
                className="block rounded-lg border border-slate-200 bg-white p-4 hover:border-slate-400"
              >
                <div className="flex items-baseline justify-between">
                  <h2 className="font-semibold">{t.title}</h2>
                  <span className="text-xs uppercase text-slate-500">{t.status}</span>
                </div>
                <p className="text-sm text-slate-600">
                  {t.location} · {formatDate(t.start_date)} – {formatDate(t.end_date)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
