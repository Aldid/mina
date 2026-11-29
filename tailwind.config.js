/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        mina: {
          50: '#FFFFFF',
          100: '#F8F7FA',
          200: '#EFEBF3',
          300: '#E7E3EC',
          400: '#CEC7D7',
          500: '#9891A0',
          600: '#625C69',
          700: '#453F4B',
          800: '#2C2733',
          900: '#19161D',
        },
        plum: {
          50: '#FAF5F7',
          100: '#F2E9EE',
          200: '#E2CDD7',
          300: '#C9A3B5',
          400: '#A56D88',
          500: '#844162',
          600: '#6E2B4B',
          700: '#58213B',
        },
      },
      fontFamily: {
        sans: ['var(--font-ui)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['var(--font-editorial)', 'Georgia', 'serif'],
      },
      animation: {
        'scan': 'scan 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        scan: {
          '0%, 100%': { transform: 'translateY(0%)' },
          '50%': { transform: 'translateY(100%)' },
        },
      },
    },
  },
  plugins: [],
};
