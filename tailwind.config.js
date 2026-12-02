/** @type {import('tailwindcss').Config} */
export default {
  future: { hoverOnlyWhenSupported: true },
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        land: { raw: '(min-width: 640px) and (orientation: landscape)' },
        short: { raw: '(max-height: 560px)' },
      },
      colors: {
        void: '#06080d',
        panel: '#0b0f17',
        line: '#1b2230',
        fog: '#8b93a3',
        bone: '#e9e6de',
        mint: '#6ff2c1',
        sky: '#7aa2ff',
        amber: '#ffb547',
        alert: '#ff5f56',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Inter Tight"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
