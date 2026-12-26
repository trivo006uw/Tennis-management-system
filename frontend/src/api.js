// Base URL of the Express backend. Set VITE_API_URL in frontend/.env (see .env.example).
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Key used to store the JWT in the browser's localStorage.
export const TOKEN_KEY = 'token'

// Called when a logged-in request gets a 401 (expired or invalid token).
// AuthProvider sets this so it can log the user out and go to /login.
// api.js can't use React hooks itself, so the context "registers" a callback here.
let onUnauthorized = null
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

// One helper that every page uses to talk to the backend.
//
//   const data = await apiRequest('/tournaments')
//   const data = await apiRequest('/users/login', { method: 'POST', body: { email, password } })
//
// Unlike Supertest, fetch takes everything (method, headers, body) in ONE call.
export async function apiRequest(path, { method = 'GET', body } = {}) {
  const headers = {}

  // Only send a JSON body (and the matching header) when there is one.
  // Without this header, express.json() ignores the body and req.body is empty.
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  // If the user is logged in, send the token the way authMiddleware.js expects.
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    // fetch does not convert objects for you: turn it into a JSON string.
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  // Some responses may have no JSON body; don't crash if parsing fails.
  const data = await response.json().catch(() => null)

  // fetch does NOT throw on 400/401/404/500, only on network failure.
  // So check response.ok ourselves and throw the backend's message.
  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`)
    error.status = response.status // lets pages react to 401 / 403 / 409

    // A 401 on a request that carried a token means the token expired (they last 2h).
    // Without a token, a 401 just means a wrong password on the login form.
    if (response.status === 401 && token && onUnauthorized) {
      onUnauthorized()
    }
    throw error
  }

  return data
}
