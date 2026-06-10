// tailwind.config.cjs
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(210, 100%, 55%)',
        secondary: 'hsl(340, 80%, 60%)',
        accent: 'hsl(45, 100%, 50%)',
        darkBg: 'hsl(210, 10%, 10%)',
        glass: 'rgba(255,255,255,0.07)'
      },
      borderRadius: {
        xl: '1.5rem'
      },
      boxShadow: {
        glass: '0 4px 30px rgba(0,0,0,0.12)'
      }
    }
  },
  plugins: []
};
