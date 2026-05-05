/** @type {import('tailwindcss').Config} */
// BOOKED. design tokens — editorial palette: dark navy + bone + rust red.
// Fonts: Fraunces (serif headlines), JetBrains Mono (labels), Inter (body).
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0E1A2B',
        'ink-soft': '#1B2940',
        bone: '#F5F1E8',
        'bone-warm': '#EBE4D2',
        paper: '#FAF7EE',
        rust: '#D7411E',
        'rust-deep': '#A82F14',
        gold: '#C9A55A',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
