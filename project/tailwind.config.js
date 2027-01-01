/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Cairo', 'sans-serif'],
        body: ['Tajawal', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef7f7',
          100: '#d6ecec',
          200: '#afd9da',
          300: '#7fbfc2',
          400: '#4c9fa5',
          500: '#2f858c',
          600: '#226b73',
          700: '#1d575e',
          800: '#1a484e',
          900: '#14343a',
          950: '#0a2226',
        },
      },
      keyframes: {
        'marker-ping': {
          '0%': { transform: 'scale(1)', opacity: '0.9' },
          '80%, 100%': { transform: 'scale(2.6)', opacity: '0' },
        },
        'fade-up': {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'marker-ping': 'marker-ping 1.6s cubic-bezier(0,0,0.2,1) infinite',
        'fade-up': 'fade-up 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};
