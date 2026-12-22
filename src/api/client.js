// File purpose: shared Axios instance — adds Bearer token and handles 401 responses.

import axios from 'axios'                                             // HTTP client library.

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1'  // Production API base; local fallback.
const TOKEN_KEY = 'lensflow_token'                                    // localStorage key for the bearer token.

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
    const status = error?.response?.status                            // HTTP status if the server replied.
    const url = error?.config?.url || ''                              // URL that was called.
    const isLogin = url.includes('/auth/login')                       // Login failures should not redirect.

    if (status === 401 && !isLogin) {                                 // Token expired or invalid?
      localStorage.removeItem(TOKEN_KEY)                              // Drop the bad token.
      if (!window.location.pathname.startsWith('/login')) {           // Don't redirect if already on login.
        window.location.href = '/login'                               // Send user to sign in.
      }
    }

    return Promise.reject(error)                                      // Re-throw so callers can react.
  }
)

export { TOKEN_KEY }                                                  // Re-export key name for AuthContext.
export default api                                                    // Default export: the axios instance.