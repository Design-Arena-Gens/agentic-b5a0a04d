/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'nova-dark': '#0a0e1a',
        'nova-darker': '#060912',
        'nova-blue': '#3b82f6',
        'nova-purple': '#8b5cf6',
        'nova-cyan': '#06b6d4',
      },
    },
  },
  plugins: [],
}
