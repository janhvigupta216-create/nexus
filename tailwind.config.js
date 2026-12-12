/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nexus: {
          bg: '#080A09',
          sidebar: '#0C100D',
          card: '#101411',
          secondary: '#151B16',
          green: '#A3FF12',
          text: '#F4F7F4',
          muted: '#89948B',
          border: '#242B25',
          critical: '#FF4545',
          high: '#FF9F43',
          medium: '#FFD166',
          low: '#57C785',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'nexus-glow': '0 0 18px rgba(163, 255, 18, 0.14)',
        'nexus-glow-sm': '0 0 10px rgba(163, 255, 18, 0.10)',
        'nexus-panel': '0 8px 32px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};
