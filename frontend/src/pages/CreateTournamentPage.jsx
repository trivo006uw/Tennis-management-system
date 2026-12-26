import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../api.js'
import TournamentForm from '../components/TournamentForm.jsx'

const EMPTY_FORM = { title: '', location: '', start_date: '', end_date: '', max_players: '' }

export default function CreateTournamentPage() {
  const navigate = useNavigate()

  // TournamentForm calls this with the form values; if it throws,
  // the form shows the error message.
  async function createTournament(values) {
    const data = await apiRequest('/tournaments', {
      method: 'POST',
      body: {
        ...values,
        // Inputs always give strings, but the backend checks
        // Number.isInteger(max_players), so "16" would be rejected. Convert it.
        max_players: Number(values.max_players),
      },
    })
    // Backend sends { tournament: {...} } with the new id: go to its page.
    navigate(`/tournaments/${data.tournament.id}`)
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-4 text-2xl font-bold">New tournament</h1>
      <TournamentForm
        initialValues={EMPTY_FORM}
        onSubmit={createTournament}
        submitLabel="Create tournament"
        onCancel={() => navigate('/tournaments')}
      />
    </div>
  )
}
