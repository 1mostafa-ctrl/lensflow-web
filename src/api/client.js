// File purpose: shared Axios instance — adds Bearer token, wraps every failure in ApiError, handles 401.

import axios from 'axios'                                             // HTTP client library.

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1'  // Production API base; local fallback.
const TOKEN_KEY = 'lensflow_token'                                    // localStorage key for the bearer token.

/**
 * Normalized error thrown by every failed request. Callers should read:
 *   err.message    → human-readable, safe to show
 *   err.code       → machine code, e.g. 'INVALID_CREDENTIALS'
 *   err.errors     → { field: [messages] } on 422 validation
 *   err.status     → HTTP status (or 0 for network failures)
 *   err.response   → raw axios response (kept for backward compatibility)
 */
export class ApiError extends Error {
  constructor({ status, code, message, errors, details, raw }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.errors = errors
    this.details = details
    this.raw = raw
    // Backward compat: legacy catch blocks read `err?.response?.data?.message`.
    this.response = raw?.response
  }
  get isValidation()   { return this.status === 422 }
  get isUnauthorized() { return this.status === 401 }
  get isForbidden()    { return this.status === 403 }
  get isNotFound()     { return this.status === 404 }
  get isNetwork()      { return this.status === 0 }
  fieldErrors()        { return this.errors ?? {} }
  firstError(field)    { return this.errors?.[field]?.[0] ?? null }
}

const api = axios.create({                                            // Create our configured axios instance.
  baseURL: API_URL,                                                   // Every request goes under this base.
  headers: { Accept: 'application/json' },                            // Ask Laravel to always reply with JSON.
})

api.interceptors.request.use((config) => {                            // Runs BEFORE every request.
  const token = localStorage.getItem(TOKEN_KEY)                       // Read the saved token (or null).
  if (token) {                                                        // If we have one...
    config.headers.Authorization = `Bearer ${token}`                  // ...attach it as a Bearer header.
  }
  return config                                                       // Continue with the request.
})

api.interceptors.response.use(                                        // Runs AFTER every response.
  (response) => response,                                             // Success → pass through unchanged.
  (error) => {                                                        // Failure handler:
    const status  = error?.response?.status ?? 0                      // HTTP status (0 = network error).
    const payload = error?.response?.data ?? null                     // Server JSON body, if any.

    const code    = payload?.code    ?? (status ? `HTTP_${status}` : 'NETWORK')
    const message = payload?.message ?? defaultMessage(status)

    // Token expired/invalid → clear + bounce to login (but not for login failures —
    // those carry code INVALID_CREDENTIALS and the login page shows the error inline).
    if (status === 401 && code !== 'INVALID_CREDENTIALS') {
      localStorage.removeItem(TOKEN_KEY)
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }

    return Promise.reject(new ApiError({
      status,
      code,
      message,
      errors:  payload?.errors,
      details: payload?.details,
      raw:     error,
    }))
  }
)

function defaultMessage(status) {                                     // Fallback when server sends no message.
  switch (status) {
    case 0:   return 'Network error. Check your connection and try again.'
    case 401: return 'You need to sign in to continue.'
    case 403: return 'You do not have permission to do that.'
    case 404: return 'We couldn’t find what you were looking for.'
    case 409: return 'That conflicts with something already on record.'
    case 422: return 'Please double-check the form and try again.'
    case 429: return 'Too many requests. Please slow down.'
    case 500: return 'Something went wrong on our end.'
    default:  return `Request failed (${status}).`
  }
}

export { TOKEN_KEY }                                                  // Re-export key name for AuthContext.
export default api                                                    // Default export: the axios instance.