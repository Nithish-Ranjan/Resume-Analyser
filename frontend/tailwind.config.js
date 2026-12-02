/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#0B1020',
        darkblue: '#111A35',
        violet: {
          electric: '#8B5CF6',
          lavender: '#C4B5FD',
        },
        brightblue: '#38BDF8',
        lightbg: '#F8F9FC',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Manrope', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(139, 92, 246, 0.45)',
        'glow-blue': '0 0 40px -10px rgba(56, 189, 248, 0.35)',
        card: '0 1px 3px rgba(11, 16, 32, 0.05), 0 10px 30px -12px rgba(17, 26, 53, 0.08)',
      },
    },
  },
  plugins: [],
};
