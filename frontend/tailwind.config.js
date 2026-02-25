import typography from '@tailwindcss/typography';
import containerQueries from '@tailwindcss/container-queries';
import animate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['index.html', 'src/**/*.{js,ts,jsx,tsx,html,css}'],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        border: 'oklch(var(--border))',
        input: 'oklch(var(--input))',
        ring: 'oklch(var(--ring) / <alpha-value>)',
        background: 'oklch(var(--background))',
        foreground: 'oklch(var(--foreground))',
        primary: {
          DEFAULT: 'oklch(var(--primary) / <alpha-value>)',
          foreground: 'oklch(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'oklch(var(--secondary) / <alpha-value>)',
          foreground: 'oklch(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'oklch(var(--destructive) / <alpha-value>)',
          foreground: 'oklch(var(--destructive-foreground))',
        },
        success: {
          DEFAULT: 'oklch(var(--success) / <alpha-value>)',
          foreground: 'oklch(var(--success-foreground))',
        },
        muted: {
          DEFAULT: 'oklch(var(--muted) / <alpha-value>)',
          foreground: 'oklch(var(--muted-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'oklch(var(--accent) / <alpha-value>)',
          foreground: 'oklch(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'oklch(var(--popover))',
          foreground: 'oklch(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'oklch(var(--card))',
          foreground: 'oklch(var(--card-foreground))',
        },
        chart: {
          1: 'oklch(var(--chart-1))',
          2: 'oklch(var(--chart-2))',
          3: 'oklch(var(--chart-3))',
          4: 'oklch(var(--chart-4))',
          5: 'oklch(var(--chart-5))',
        },
        // Corporate navy scale
        navy: {
          950: 'oklch(var(--navy-950) / <alpha-value>)',
          900: 'oklch(var(--navy-900) / <alpha-value>)',
          800: 'oklch(var(--navy-800) / <alpha-value>)',
          700: 'oklch(var(--navy-700) / <alpha-value>)',
          600: 'oklch(var(--navy-600) / <alpha-value>)',
          500: 'oklch(var(--navy-500) / <alpha-value>)',
          400: 'oklch(var(--navy-400) / <alpha-value>)',
          300: 'oklch(var(--navy-300) / <alpha-value>)',
          200: 'oklch(var(--navy-200) / <alpha-value>)',
          100: 'oklch(var(--navy-100) / <alpha-value>)',
          50: 'oklch(var(--navy-50) / <alpha-value>)',
        },
        // Gold scale
        gold: {
          600: 'oklch(var(--gold-600) / <alpha-value>)',
          500: 'oklch(var(--gold-500) / <alpha-value>)',
          400: 'oklch(var(--gold-400) / <alpha-value>)',
          300: 'oklch(var(--gold-300) / <alpha-value>)',
          100: 'oklch(var(--gold-100) / <alpha-value>)',
        },
        // Legacy corporate tokens
        'corporate-navy': 'oklch(var(--corporate-navy) / <alpha-value>)',
        'corporate-navy-light': 'oklch(var(--corporate-navy-light) / <alpha-value>)',
        'corporate-gold': 'oklch(var(--corporate-gold) / <alpha-value>)',
        'corporate-gold-dark': 'oklch(var(--corporate-gold-dark) / <alpha-value>)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        soft: '0 2px 8px rgba(0, 0, 0, 0.06)',
        medium: '0 4px 16px rgba(0, 0, 0, 0.10)',
        strong: '0 8px 32px rgba(0, 0, 0, 0.14)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.4s ease-out',
      },
    },
  },
  plugins: [typography, containerQueries, animate],
};
