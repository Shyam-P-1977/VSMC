const color = (name) => `rgb(var(--${name}) / <alpha-value>)`;
const statuses = ['pending', 'accepted', 'assigned', 'in-progress', 'awaiting-parts', 'completed', 'cancelled', 'rejected'];

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        teal: {
          50: '#F0F9F8',
          100: color('brand-light'),
          200: '#B2E2DE',
          300: '#83CEC8',
          400: '#4EB5AD',
          500: '#2A9A92',
          600: '#177F78',
          700: color('brand-medium'),
          800: '#054F4C',
          900: color('brand-deep'),
          950: '#022828',
        },
        yellow: {
          signal: color('signal'),
          hover: color('signal-hover'),
          tint: '#FFF9D6',
        },
        'signal-yellow': color('signal'),
        ink: {
          DEFAULT: color('ink'),
          light: '#243434',
          dark: '#0A0F0F',
        },
        surface: {
          light: '#F8FAFA',
          band: '#F3F5F5',
          dark: '#022828',
          cardDark: '#043433',
          base: color('surface-base'),
          raised: color('surface-raised'),
          overlay: color('surface-overlay'),
          muted: color('surface-muted'),
        },
        content: color('text-main'),
        muted: color('text-muted'),
        subtle: color('text-subtle'),
        edge: color('border'),
        'edge-strong': color('border-strong'),
        accent: color('accent'),
        'on-accent': color('on-accent'),
        focus: color('focus'),
        danger: color('danger'),
        'on-danger': color('on-danger'),
        status: Object.fromEntries(statuses.map(status => [status, {
          DEFAULT: color(status),
          surface: color(`${status}-bg`),
        }])),
      },
      fontFamily: {
        display: ['"Oswald"', '"Arial Narrow"', 'sans-serif'],
        condensed: ['"Oswald"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        control: 'var(--radius-control)',
        panel: 'var(--radius-panel)',
        overlay: 'var(--radius-overlay)',
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        panel: 'var(--shadow-panel)',
        overlay: 'var(--shadow-overlay)',
        'soft': '0 4px 20px -2px rgba(4, 64, 63, 0.08)',
        'soft-lg': '0 10px 30px -4px rgba(4, 64, 63, 0.12)',
        'yellow-glow': '0 0 25px -3px rgba(255, 214, 10, 0.4)',
      },
      spacing: {
        ...Object.fromEntries([1, 2, 3, 4, 5, 6, 8].map(step => [`token-${step}`, `var(--space-${step})`])),
        'page-gutter': 'var(--space-page)',
      },
      zIndex: Object.fromEntries(['sticky', 'popover', 'assistant', 'dialog', 'toast'].map(key => [key, `var(--z-${key})`])),
      fontSize: Object.fromEntries(['caption', 'body', 'title', 'display'].map(key => [key, `var(--type-${key})`])),
    },
  },
  plugins: [],
}
