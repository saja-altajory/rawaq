import forms from '@tailwindcss/forms'
import containerQueries from '@tailwindcss/container-queries'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  plugins: [forms, containerQueries],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'primary': '#2F7F79',
        'on-primary': '#FFFFFF',
        'primary-hover': '#266A65',
        'primary-soft': '#E6F1EF',
        'on-primary-soft': '#1F2A2E',
        'background': '#F7F8F6',
        'on-background': '#1F2A2E',
        'surface': '#FFFFFF',
        'on-surface': '#1F2A2E',
        'surface-subtle': '#F0F2F0',
        'on-surface-secondary': '#5B6A70',
        'on-surface-hint': '#8A979C',
        'border': '#E4E8E6',
        'border-strong': '#CBD3D0',
        'status-pending': '#B7791F',
        'status-pending-bg': '#FDF6E9',
        'status-confirmed': '#2F7F79',
        'status-confirmed-bg': '#E6F1EF',
        'status-completed': '#5B6A70',
        'status-completed-bg': '#F0F2F1',
        'status-cancelled': '#B5483F',
        'status-cancelled-bg': '#FBECEB',
        'status-noshow': '#6B7280',
        'status-noshow-bg': '#F3F4F6',
      },
      borderRadius: {
        'sm': '8px',
        'control': '10px',
        'card': '12px',
        'card-lg': '16px',
        'full': '9999px',
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        '2xl': '32px',
        '3xl': '48px',
      },
      fontFamily: {
        sans: ['IBM Plex Sans Arabic', 'sans-serif'],
        body: ['IBM Plex Sans Arabic', 'sans-serif'],
        caption: ['IBM Plex Sans Arabic', 'sans-serif'],
        heading: ['IBM Plex Sans Arabic', 'sans-serif'],
        title: ['IBM Plex Sans Arabic', 'sans-serif'],   
        numeric: ['IBM Plex Sans Arabic', 'sans-serif'], 
      },
      fontSize: {
        'page-title': ['24px', { lineHeight: '38px', fontWeight: '600' }],
        'section-title': ['18px', { lineHeight: '29px', fontWeight: '500' }],
        'body-lg': ['16px', { lineHeight: '26px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '22px', fontWeight: '400' }],
        'label-md': ['14px', { lineHeight: '22px', fontWeight: '500' }],
        'caption': ['12px', { lineHeight: '19px', fontWeight: '400' }],
        'numeric-md': ['14px', { lineHeight: '20px', fontWeight: '500' }],
      },
      transitionDuration: {
        'state-change': '150ms',
        'surface-enter': '200ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
      },
    
    },
  },
}