/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#14b8a6', dark: '#0f766e', light: '#2dd4bf' },
        surface: { DEFAULT: '#111827', 2: '#1e293b', 3: '#0f172a' },
      },
      backgroundImage: {
        'grad-dark': 'linear-gradient(135deg, #0b0f19 0%, #0d1525 50%, #0b0f19 100%)',
      },
      animation: {
        'gradient': 'gradient 8s ease infinite',
        'float': 'float 6s ease-in-out infinite',
        'fade-up': 'fadeUp .5s ease both',
        'pulse-slow': 'pulse 3s ease infinite',
      },
      keyframes: {
        gradient: {
          '0%,100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeUp: {
          from: { opacity: 0, transform: 'translateY(18px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
