/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FF6B9A',
          light: '#FF8FB3',
          dark: '#E5527F'
        },
        secondary: {
          DEFAULT: '#9B87F5',
          light: '#B5A6F8',
          dark: '#7C6FE0'
        },
        accent: {
          DEFAULT: '#7ED6A7',
          light: '#9DE3BE',
          dark: '#5BC88A'
        },
        background: '#FFF8FB',
        surface: '#FFFFFF',
        text: '#2D2D2D',
        'text-muted': '#6B7280',
        risk: {
          low: '#22C55E',
          moderate: '#F59E0B',
          high: '#F97316',
          critical: '#EF4444'
        },
        surfaceDark: {
          primary: '#0F0712',
          secondary: '#170E1E',
          tertiary: '#24172F'
        }
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(135deg, #FF6B9A 0%, #9B87F5 50%, #7ED6A7 100%)',
        'gradient-primary': 'linear-gradient(135deg, #FF6B9A, #FF8FB3)',
        'gradient-ai': 'linear-gradient(135deg, #9B87F5, #7C6FE0)',
        'gradient-wellness': 'linear-gradient(135deg, #7ED6A7, #5BC88A)',
        'gradient-glass': 'linear-gradient(135deg, rgba(255,255,255,0.25), rgba(255,255,255,0.05))'
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px'
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(255, 107, 154, 0.08), 0 2px 8px rgba(155, 135, 245, 0.06)',
        'glass-hover': '0 20px 60px rgba(255, 107, 154, 0.18), 0 8px 24px rgba(155, 135, 245, 0.12)',
        'glow-primary': '0 0 30px rgba(255, 107, 154, 0.4)',
        'glow-secondary': '0 0 30px rgba(155, 135, 245, 0.4)'
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'scroll': 'scroll 30s linear infinite',
        'gradient-shift': 'gradientShift 8s ease infinite'
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' }
        },
        scroll: {
          'from': { transform: 'translateX(0)' },
          'to': { transform: 'translateX(-50%)' }
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' }
        }
      }
    },
  },
  plugins: [],
}
