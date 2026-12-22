// File purpose: Vite configuration — React plugin + Tailwind v4 plugin.

import { defineConfig } from 'vite'                                    // Vite's config helper.
import react from '@vitejs/plugin-react'                              // Official React plugin (JSX, fast refresh).
import tailwindcss from '@tailwindcss/vite'                           // Tailwind v4 plugin (no PostCSS config needed).

export default defineConfig({                                          // Export the config object.
  plugins: [react(), tailwindcss()],                                   // Enable React + Tailwind.
  server: {                                                            // Dev server settings.
    port: 5173,                                                        // Must match FRONTEND_URL in Laravel's .env.
  },
})