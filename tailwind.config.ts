import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        // Fijo: derivado de --radius (12px) volvería circulares los checkbox de 16px.
        sm: '4px',
        xs: '2px',
        xl: '16px',
        '2xl': '24px',
        '3xl': '32px',
        pill: '9999px',
        // Campos de formulario: DESIGN.md pide 8px y rounded-lg mide 16px.
        field: '8px',
      },
      // DESIGN.md §5
      boxShadow: {
        'elevation-1': '0 1px 2px rgba(25, 43, 82, 0.06)',
        'elevation-2': '0 8px 24px -8px rgba(25, 43, 82, 0.25)',
        'elevation-3': '0 24px 48px -12px rgba(25, 43, 82, 0.35)',
      },
      // Roles tipográficos de DESIGN.md §3.2: text-page-title, text-body-sm…
      fontSize: {
        'page-title': ['30px', { lineHeight: '1.2', letterSpacing: '-0.6px', fontWeight: '700' }],
        'page-title-lg': ['36px', { lineHeight: '1.2', letterSpacing: '-0.6px', fontWeight: '700' }],
        'section-title': ['20px', { lineHeight: '1.3', letterSpacing: '-0.3px', fontWeight: '600' }],
        'card-title-lg': ['24px', { lineHeight: '1.25', letterSpacing: '-0.4px', fontWeight: '700' }],
        'card-title': ['18px', { lineHeight: '1.33', letterSpacing: '-0.2px', fontWeight: '600' }],
        subtitle: ['16px', { lineHeight: '1.5', letterSpacing: '-0.16px', fontWeight: '600' }],
        'body-md': ['16px', { lineHeight: '1.5', letterSpacing: '-0.16px', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '1.43', letterSpacing: '-0.14px', fontWeight: '400' }],
        'body-sm-bold': ['14px', { lineHeight: '1.43', letterSpacing: '-0.14px', fontWeight: '600' }],
        'button-md': ['14px', { lineHeight: '1.43', letterSpacing: '-0.14px', fontWeight: '600' }],
        caption: ['12px', { lineHeight: '1.33', fontWeight: '400' }],
        'caption-bold': ['12px', { lineHeight: '1.33', fontWeight: '600' }],
        'table-header': ['12px', { lineHeight: '1.33', letterSpacing: '0.2px', fontWeight: '600' }],
        micro: ['10px', { lineHeight: '1.4', fontWeight: '500' }],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
          deep: 'hsl(var(--primary-deep))',
          soft: 'hsl(var(--primary-soft))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
          category: 'hsl(var(--accent-category))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        page: 'hsl(var(--background))',
        canvas: 'hsl(var(--card))',
        'surface-soft': 'hsl(var(--surface-soft))',
        hairline: {
          DEFAULT: 'hsl(var(--border))',
          soft: 'hsl(var(--hairline-soft))',
        },
        ink: {
          DEFAULT: 'hsl(var(--foreground))',
          secondary: 'hsl(var(--ink-secondary))',
          button: {
            DEFAULT: 'hsl(var(--ink-button))',
            foreground: 'hsl(var(--ink-button-foreground))',
          },
        },
        disabled: 'hsl(var(--disabled))',
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar))',
          foreground: 'hsl(var(--sidebar-foreground))',
        },
        success: {
          DEFAULT: 'hsl(var(--success))',
          foreground: 'hsl(var(--success-foreground))',
          strong: 'hsl(var(--success-strong))',
          'soft-bg': 'hsl(var(--success-soft-bg))',
          'soft-text': 'hsl(var(--success-soft-text))',
        },
        critical: {
          DEFAULT: 'hsl(var(--critical))',
          strong: 'hsl(var(--critical-strong))',
          'soft-bg': 'hsl(var(--critical-soft-bg))',
          'soft-text': 'hsl(var(--critical-soft-text))',
        },
        warning: {
          DEFAULT: 'hsl(var(--warning))',
          foreground: 'hsl(var(--warning-foreground))',
          'soft-bg': 'hsl(var(--warning-soft-bg))',
          'soft-text': 'hsl(var(--warning-soft-text))',
        },
        info: {
          DEFAULT: 'hsl(var(--info))',
          foreground: 'hsl(var(--info-foreground))',
          'soft-bg': 'hsl(var(--info-soft-bg))',
          'soft-text': 'hsl(var(--info-soft-text))',
        },
        course: {
          active: 'hsl(var(--course-active))',
          'active-strong': 'hsl(var(--course-active-strong))',
          closed: 'hsl(var(--course-closed))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [animate],
};
export default config;
