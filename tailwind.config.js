/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ocean: {
          bg: '#041427',
          panel: 'rgba(8, 35, 68, 0.82)',
          cyan: '#22d3ee',
          blue: '#38bdf8',
          line: 'rgba(0, 180, 255, 0.45)'
        }
      },
      boxShadow: {
        glow: '0 0 18px rgba(34, 211, 238, 0.28)',
        insetGlow: 'inset 0 0 24px rgba(56, 189, 248, 0.16)'
      },
      animation: {
        pulseSoft: 'pulseSoft 2.8s ease-in-out infinite',
        wave: 'wave 7s linear infinite',
        swim: 'swim 9s ease-in-out infinite',
        patrol: 'patrol 14s ease-in-out infinite',
        blink: 'blink 1.6s ease-in-out infinite'
      },
      keyframes: {
        pulseSoft: {
          '0%, 100%': { opacity: '0.72', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.025)' }
        },
        wave: {
          '0%': { transform: 'translateX(-24px)' },
          '100%': { transform: 'translateX(24px)' }
        },
        swim: {
          '0%, 100%': { transform: 'translateX(-10px) translateY(0)' },
          '50%': { transform: 'translateX(22px) translateY(-8px)' }
        },
        patrol: {
          '0%, 100%': { transform: 'translateX(-10px) translateY(0)' },
          '50%': { transform: 'translateX(58px) translateY(-18px)' }
        },
        blink: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '1' }
        }
      }
    }
  },
  plugins: []
};
