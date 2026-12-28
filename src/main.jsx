// File purpose: entry — mounts React with Router, MotionConfig, AuthProvider, ErrorBoundary, and toast container.

import { StrictMode } from 'react'                                      // Dev checks.
import { createRoot } from 'react-dom/client'                          // React 18 root API.
import { BrowserRouter } from 'react-router-dom'                       // Client-side routing.
import { MotionConfig } from 'framer-motion'                           // Global motion settings.
import { ToastContainer } from 'react-toastify'                        // Global toast notifications.
import 'react-toastify/dist/ReactToastify.css'                         // Default toast styles.
import App from './App.jsx'                                            // Root component.
import { AuthProvider } from './context/AuthContext.jsx'               // Global auth state.
import ErrorBoundary from './components/ErrorBoundary.jsx'             // Catches unexpected render errors.
import './index.css'                                                    // Tailwind + brand tokens.

createRoot(document.getElementById('root')).render(                     // Mount React into #root.
  <StrictMode>
    {/* Catch unexpected render errors at the root */}
    <ErrorBoundary>
      {/* Enable routing */}
      <BrowserRouter>
        {/* Respect OS reduced-motion preference */}
        <MotionConfig reducedMotion="user">
          {/* Provide auth state */}
          <AuthProvider>
            {/* Render the router */}
            <App />
            {/* Global toast stack — dark theme matches the redesign */}
            <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar
              newestOnTop
              closeOnClick
              pauseOnHover
              theme="dark"
            />
          </AuthProvider>
        </MotionConfig>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
)