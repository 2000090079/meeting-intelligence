/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#0c0a14',
        surface: '#120e23',
        raised: '#1a1530',
        border: '#2a2048',
        violet: {
          DEFAULT: '#7c3aed',
          light: '#a78bfa',
          dark: '#5b21b6',
          glow: 'rgba(124,58,237,0.35)'
        },
        amber: {
          DEFAULT: '#f59e0b',
          light: '#fcd34d'
        },
        emerald: {
          DEFAULT: '#10b981'
        },
        muted: '#5a4f7a',
        soft: '#a89bc8',
        bright: '#e4e0f0'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
        '3xl': '20px'
      }
    }
  },
  plugins: []
};
