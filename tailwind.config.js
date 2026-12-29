/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#195FC7',
          dark: '#1552AF',
          light: '#94C7FF',
          cyan: '#72DCC8',
        },
        bg: {
          primary: '#0E151F',
          secondary: '#15202E',
          tertiary: '#1A293B',
          card: '#1D2C3D',
        },
        text: {
          primary: '#F0F5FC',
          secondary: '#B8C7DA',
          muted: '#A5B6CC',
        },
        success: '#76E0B0',
        danger: '#FF9797',
        warning: '#FFD186',
        info: '#94C7FF',
      },
      fontFamily: {
        sans: ['PingFang SC', 'Microsoft YaHei', 'sans-serif'],
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite alternate',
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 110, 255, 0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(0, 110, 255, 0.4)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
  ],
}
