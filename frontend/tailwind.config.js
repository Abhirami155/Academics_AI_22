/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eef4ff',
          100: '#dde9ff',
          200: '#b3cfff',
          300: '#76aaff',
          400: '#3380ff',
          500: '#1a66ff',
          600: '#0047e6',
          700: '#0038c8',
          800: '#0030a5',
          900: '#002883',
        },
        dark: {
          900: '#0a0f1e',
          800: '#0f1629',
          700: '#151e38',
          600: '#1c2847',
          500: '#243256',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(26,102,255,0.3)' },
          '100%': { boxShadow: '0 0 40px rgba(26,102,255,0.6)' },
        }
      }
    },
  },
  plugins: [],
}
