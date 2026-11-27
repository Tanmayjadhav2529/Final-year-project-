/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        industrial: {
          dark: '#0f172a',      // Slate 900 for sidebar/headers
          darker: '#0b1120',    // Deeper charcoal
          surface: '#1e293b',   // Slate 800 for dark cards/panels
          light: '#f8fafc',     // Slate 50 for main background
          canvas: '#f1f5f9',    // Slate 100 for secondary backgrounds
          card: '#ffffff',      // Pure white cards
          border: '#e2e8f0',    // Slate 200 border
          text: '#0f172a',      // Slate 900 primary text
          muted: '#64748b',     // Slate 500 secondary text
          accent: '#2563eb',    // Industrial blue
          accentHover: '#1d4ed8',
          good: '#10b981',      // Emerald 500 for GOOD classification
          goodBg: '#ecfdf5',    // Emerald 50
          bad: '#ef4444',       // Rose/Red 500 for BAD classification
          badBg: '#fef2f2',     // Rose 50
          warn: '#f59e0b',      // Amber 500 for Warnings
          warnBg: '#fffbeb',    // Amber 50
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'panel': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
        'glow-good': '0 0 15px -3px rgba(16, 185, 129, 0.3)',
        'glow-bad': '0 0 15px -3px rgba(239, 68, 68, 0.3)',
      }
    },
  },
  plugins: [],
}
