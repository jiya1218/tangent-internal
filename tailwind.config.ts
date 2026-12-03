import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        champagne: {
          100: '#F5E8C7',
          400: '#D4B26F',
          500: '#C7A15A',
          600: '#9B7832',
        },
        bronze: {
          400: '#D08B4B',
          500: '#B87333',
          700: '#8A511B',
        },
        obsidian: {
          950: '#08090B',
          900: '#0E1014',
          800: '#15171C',
          700: '#1D2027',
        },
        brand: {
          50: '#f0f4ff',
          100: '#e0e9fe',
          200: '#bae6fd',
          500: '#C7A15A',
          600: '#B87333',
          700: '#8A511B',
        }
      },
      keyframes: {
        'float-particle': {
          '0%, 100%': { transform: 'translateY(0px) scale(1)', opacity: '0.3' },
          '50%': { transform: 'translateY(-25px) scale(1.2)', opacity: '0.8' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -40px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.95)' },
        },
      },
      animation: {
        'float-particle': 'float-particle 6s ease-in-out infinite',
        blob: 'blob 10s infinite ease-in-out',
      },
    },
  },
  plugins: [],
};
export default config;
