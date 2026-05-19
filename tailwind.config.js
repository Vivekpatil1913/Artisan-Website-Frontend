/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}', './admin/src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#2D325A',
        'navy-dark': '#24294A',
        gold: '#D18B1F',
        'gold-light': '#F4D8A5',
        cream: '#F5F0E8',
        'card-white': '#FFFFFF',
        'border-gray': '#D8D1C8',
        'light-gray': '#E9E3DA',
        'text-dark': '#2B1F1A',
        'text-secondary': '#7A7268',
        'text-muted': '#A39A90',
        success: '#2D8653',
        error: '#C0392B',
        // Admin theme tokens (scoped by usage, does not replace seller tokens)
        'admin-primary': '#2D325A',
        'admin-primary-dark': '#24294A',
        'admin-gold': '#D18B1F',
        'admin-bg': '#F4F6FA',
        'admin-card': '#FFFFFF',
        'admin-border': '#E0E0E0',
        'admin-text': '#1A1A2E',
        'admin-text-secondary': '#5A5A72',
        'admin-success': '#2D8653',
        'admin-danger': '#C0392B',
        'admin-purple': '#9B26AF',
        'admin-warning': '#C47D10',
        'admin-info': '#1A6EBF',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        heading: ['"Playfair Display"', 'ui-serif', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 8px 20px rgba(36, 41, 74, 0.08)',
        'admin-card': '0 10px 30px rgba(36, 41, 74, 0.10)',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
}

