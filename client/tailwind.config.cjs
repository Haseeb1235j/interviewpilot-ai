module.exports = {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#f0f9ff', 500: '#0ea5e9', 600: '#0284c7', 900: '#0c4a6e' },
        surface: { 900: '#0a0f1e', 800: '#0f172a', 700: '#1e293b', 600: '#334155' },
        accent: { green: '#22d3ee', purple: '#a78bfa', gold: '#fbbf24', red: '#f87171' }
      },
      fontFamily: { sans: ['Inter', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'typewriter': 'typewriter 2s steps(40) 1',
        'blink-cursor': 'blink 0.7s steps(1) infinite'
      }
    }
  },
  plugins: [
    require('@tailwindcss/typography')
  ]
};
