/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        ar: ['Cairo', 'system-ui', 'sans-serif'],
        en: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '4xl': '2rem',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(79, 70, 229, 0.10)',
        'glass-dark': '0 8px 32px rgba(0, 0, 0, 0.35)',
        glow: '0 0 40px rgba(124, 58, 237, 0.25)',
      },
    },
  },
  plugins: [],
};
