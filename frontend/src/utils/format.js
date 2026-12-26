// Turn the backend's timestamp string into something readable, e.g. "Mar 3, 2027".
export function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
