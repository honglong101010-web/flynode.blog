/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        pixel: {
          bg: '#2d1b69',        // Dark Purple Primary
          dark: '#1a1040',      // Deep Dark Secondary
          surface: '#221551',   // Surface
          panel: '#35217d',     // Lighter panel
          blue: '#4a90d9',      // Pixel Blue
          'blue-hover': '#5aa0e9',
          red: '#ff6b6b',       // Pixel Red
          gold: '#ffd93d',      // Pixel Gold
          green: '#50c878',     // Pixel Green
          text: '#e0e0ff',      // Light Text
          muted: '#a39fc2',     // Muted Text
          border: '#1a1040',    // Bold 2px border
        }
      },
      fontFamily: {
        mono: [
          '"Courier New"',
          'Courier',
          '"Lucida Console"',
          'Consolas',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'monospace'
        ],
      },
      boxShadow: {
        'pixel': '4px 4px 0px #1a1040',
        'pixel-sm': '2px 2px 0px #1a1040',
        'pixel-lg': '6px 6px 0px #1a1040',
        'pixel-gold': '4px 4px 0px #ffd93d',
        'pixel-blue': '4px 4px 0px #4a90d9',
        'pixel-red': '4px 4px 0px #ff6b6b',
        'pixel-green': '4px 4px 0px #50c878',
        'aura-gold': '4px 4px 0 #ffd93d, -2px -2px 0 #ffd93d',
        'aura-blue': '4px 4px 0 #4a90d9, -2px -2px 0 #4a90d9',
        'aura-red': '4px 4px 0 #ff6b6b, -2px -2px 0 #ff6b6b',
        'aura-green': '4px 4px 0 #50c878, -2px -2px 0 #50c878',
      },
      transitionTimingFunction: {
        'pixel': 'linear',
      },
      transitionDuration: {
        '75': '75ms',
      },
      keyframes: {
        pixelBlink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
        pixelFloat: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        scanline: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 100%' },
        }
      },
      animation: {
        'pixel-blink': 'pixelBlink 0.8s steps(1) infinite',
        'pixel-float': 'pixelFloat 2s steps(2) infinite',
      }
    },
  },
  plugins: [],
}
