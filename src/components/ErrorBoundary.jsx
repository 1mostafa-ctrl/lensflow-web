// File purpose: catches unexpected render errors so the app shows a friendly fallback instead of a blank screen.

import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // Log for debugging; swap for Sentry/Bugsnag if you ever add one.
    console.error('Unhandled render error:', error, info)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-deep p-6 text-slate-100">
        <div className="max-w-md rounded-xl border border-lake/20 bg-navy p-6 shadow-xl">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-lake">LensFlow</div>
          <h1 className="mt-2 font-display text-xl font-semibold text-white">Something went wrong</h1>
          <p className="mt-2 text-sm text-slate-400">
            The page hit an unexpected error. Try reloading — if it keeps happening, contact support.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-md bg-sun px-4 py-2 text-sm font-medium text-navy transition hover:bg-sun-hover"
          >
            Reload
          </button>
        </div>
      </div>
    )
  }
}