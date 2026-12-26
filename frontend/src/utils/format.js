// Turn the backend's timestamp string into something readable, e.g. "Mar 3, 2027".
export function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// Turn the backend's timestamp (e.g. "2027-03-01T06:00:00.000Z") into the
// "YYYY-MM-DD" string an <input type="date"> needs, using the local date.
// (Slicing the string would use the UTC date, which can be a day off.)
export function toDateInput(value) {
  const d = new Date(value)
  const month = String(d.getMonth() + 1).padStart(2, '0') // getMonth() is 0-based
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

// Can this user edit/delete this tournament? Mirrors the backend rule in
// tournamentService: admins can edit anything, organizers only their own.
export function canManageTournament(user, tournament) {
  if (!user || !tournament) return false
  if (user.role === 'admin') return true
  return user.role === 'organizer' && Number(user.id) === Number(tournament.created_by_user_id)
}
