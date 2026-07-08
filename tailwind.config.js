/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#121212',
          elevated: '#181818',
          high: '#282828',
          press: '#3a3a3a',
        },
        accent: {
          DEFAULT: '#1db954',
          hover: '#1ed760',
          dark: '#0f7a36',
        },
        text: {
          primary: '#ffffff',
          secondary: '#b3b3b3',
          muted: '#6a6a6a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      animation: {
        equalizer: 'eqBar 900ms ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        eqBar: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
    },
  },
  plugins: [],
};