// File purpose: global auth state (user, login, logout, applyAuth) shared across the app.

import { createContext, useContext, useEffect, useState } from 'react'  // React hooks.
import api, { TOKEN_KEY } from '../api/client'                          // Configured axios + token key.

const AuthContext = createContext(null)                                 // Create the context object.

export function AuthProvider({ children }) {                            // Wraps the whole app.
  const [user, setUser] = useState(null)                                // Current user or null.
  // Start with loading=true ONLY if a token exists — avoids setState inside the effect body.
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))

  useEffect(() => {                                                     // Runs once on mount.
    const token = localStorage.getItem(TOKEN_KEY)                       // Do we have a token?
    if (!token) return                                                  // No token → loading is already false from the initializer; just return.

    let cancelled = false                                               // Guards against setting state after unmount.

    api.get('/auth/me')                                                 // Ask API who this token is.
      .then((res) => { if (!cancelled) setUser(res.data.data) })        // Store the user in state (unless unmounted).
      .catch(() => localStorage.removeItem(TOKEN_KEY))                  // Invalid token → drop it.
      .finally(() => { if (!cancelled) setLoading(false) })             // Stop loading (unless unmounted).

    return () => { cancelled = true }                                   // Cleanup on unmount — flip the guard.
  }, [])

  async function login(email, password) {                               // Login helper.
    const res = await api.post('/auth/login', { email, password })      // Call the login endpoint.
    const { user, token } = res.data.data                               // Extract user + token.
    localStorage.setItem(TOKEN_KEY, token)                              // Persist token.
    setUser(user)                                                       // Update user state.
    return user                                                         // Return so callers can redirect.
  }

  function applyAuth(user, token) {                                     // Set session directly (after OTP verify).
    localStorage.setItem(TOKEN_KEY, token)                              // Persist token.
    setUser(user)                                                       // Update user state.
  }

  async function logout() {                                             // Logout helper.
    try {                                                               // Try to revoke server-side token.
      await api.post('/auth/logout')                                    // Backend will delete the token.
    } catch {                                                           // Ignore errors (token may be gone).
    }
    localStorage.removeItem(TOKEN_KEY)                                  // Forget locally.
    setUser(null)                                                       // Clear user state.
  }

  const value = {                                                       // Bundle exposed API.
    user,                                                               // Current user (or null).
    loading,                                                            // Initial check still running?
    isAuthenticated: !!user,                                            // Convenience flag.
    isAdmin: user?.role === 'admin',                                    // Convenience flag.
    isClient: user?.role === 'client',                                  // Convenience flag.
    login,                                                              // Login function.
    applyAuth,                                                          // Set session directly.
    logout,                                                             // Logout function.
    refreshUser: () => api.get('/auth/me').then((r) => setUser(r.data.data)),  // Force-refresh user from API.
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>  // Provide to tree.
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {                                             // Hook for components.
  const ctx = useContext(AuthContext)                                   // Read the context.
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider') // Catch misuse.
  return ctx                                                            // Return { user, login, logout, ... }.
}