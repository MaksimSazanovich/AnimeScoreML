/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'primary-dark': '#0B1220',
        'secondary-dark': '#111C2F',
        'accent-dark': '#0D1728',
      },
    },
  },
  plugins: [],
}
