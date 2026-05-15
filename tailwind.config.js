/**
 * Tailwind configuration for the CyberNote design system.
 *
 * The color and typography tokens here come from the original design spec.
 * Keeping them in one place makes it easy to tweak the visual language
 * without hunting through component files.
 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#131313',
        surface: '#131313',
        'surface-dim': '#131313',
        'surface-bright': '#3a3939',
        'surface-container-lowest': '#0e0e0e',
        'surface-container-low': '#1c1b1b',
        'surface-container': '#201f1f',
        'surface-container-high': '#2a2a2a',
        'surface-container-highest': '#353534',
        'on-background': '#e5e2e1',
        'on-surface': '#e5e2e1',
        'on-surface-variant': '#b9cacb',
        outline: '#849495',
        'outline-variant': '#3a494b',

        primary: '#e3fdff',
        'primary-fixed': '#6ff6ff',
        'primary-fixed-dim': '#00dce6',
        'primary-container': '#00f3ff',
        'on-primary': '#00373a',
        'on-primary-fixed': '#002022',
        'on-primary-fixed-variant': '#004f53',

        secondary: '#ebb2ff',
        'secondary-fixed': '#f8d8ff',
        'secondary-fixed-dim': '#ebb2ff',
        'secondary-container': '#b600f8',
        'on-secondary': '#520072',
        'on-secondary-fixed': '#320047',

        tertiary: '#e8ffda',
        'tertiary-fixed': '#79ff5b',
        'tertiary-fixed-dim': '#2ae500',
        'tertiary-container': '#36fd0f',
        'on-tertiary': '#053900',
        'on-tertiary-fixed': '#022100',

        error: '#ffb4ab',
        'error-container': '#93000a',
        'on-error': '#690005',
        'on-error-container': '#ffdad6',
      },
      spacing: {
        margin: '40px',
        'sidebar-width': '280px',
        gutter: '24px',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        lg: '0.5rem',
        xl: '0.75rem',
        full: '9999px',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        'headline-md': ['"Space Grotesk"', 'sans-serif'],
        'headline-lg': ['"Space Grotesk"', 'sans-serif'],
        'body-md': ['"Hanken Grotesk"', 'sans-serif'],
        'body-lg': ['"Hanken Grotesk"', 'sans-serif'],
        'label-lg': ['"JetBrains Mono"', 'monospace'],
        'label-sm': ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        'display-1': ['48px', { lineHeight: '1.1', letterSpacing: '-0.04em', fontWeight: '700' }],
        'headline-lg': ['32px', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '600' }],
        'headline-md': ['24px', { lineHeight: '1.2', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '1.6', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '1.6', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '1.0', letterSpacing: '0.1em', fontWeight: '500' }],
        'label-sm': ['11px', { lineHeight: '1.0', letterSpacing: '0.05em', fontWeight: '400' }],
      },
    },
  },
  plugins: [],
};
