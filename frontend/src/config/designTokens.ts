/**
 * Design Tokens for MyCMC - defines a consistent design system
 */

export const designTokens = {
  // Color Palette
  colors: {
    primary: '#0b4fd6',
    primaryLight: '#dbeafe',
    primaryDark: '#0745c1',
    secondary: {
      dark: '#111827',
      gray: '#6b7280',
      danger: '#dc2626',
    },
    neutral: {
      white: '#ffffff',
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827',
    },
    status: {
      success: '#10b981',
      warning: '#f59e0b',
      error: '#dc2626',
      info: '#0b4fd6',
    },
  },

  // Typography
  typography: {
    fontFamily: {
      primary: "'Figtree', 'Segoe UI', Arial, sans-serif",
      mono: "'Monaco', 'Courier New', monospace",
    },
    fontSize: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
      '3xl': '1.875rem',
      '4xl': '2.25rem',
      '5xl': '3rem',
      '6xl': '3.75rem',
    },
    fontWeight: {
      light: 300,
      normal: 400,
      semibold: 600,
      bold: 700,
      black: 800,
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.625,
    },
  },

  // Spacing Scale
  spacing: {
    0: '0',
    1: '0.25rem',
    2: '0.5rem',
    3: '0.75rem',
    4: '1rem',
    5: '1.25rem',
    6: '1.5rem',
    8: '2rem',
    10: '2.5rem',
    12: '3rem',
    16: '4rem',
    20: '5rem',
    24: '6rem',
  },

  // Border Radius
  borderRadius: {
    none: '0',
    sm: '0.25rem',
    base: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    '2xl': '1.5rem',
    full: '9999px',
  },

  // Shadows
  shadows: {
    none: 'none',
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    card: '0 4px 14px rgba(2,6,23,0.08)',
  },

  // Breakpoints
  breakpoints: {
    xs: '320px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  // Transitions
  transitions: {
    fast: '150ms ease-in-out',
    base: '200ms ease-in-out',
    slow: '300ms ease-in-out',
  },

  // Z-index Scale
  zIndex: {
    hide: '-1',
    auto: 'auto',
    0: '0',
    10: '10',
    20: '20',
    30: '30',
    40: '40',
    50: '50',
    modal: '1000',
    popover: '1100',
    tooltip: '1200',
  },
}

// Component Size Presets
export const componentSizes = {
  button: {
    sm: {
      padding: '0.375rem 0.75rem',
      fontSize: '0.75rem',
      minHeight: '1.75rem',
    },
    md: {
      padding: '0.5rem 1rem',
      fontSize: '0.875rem',
      minHeight: '2.25rem',
    },
    lg: {
      padding: '0.75rem 1.5rem',
      fontSize: '1rem',
      minHeight: '2.75rem',
    },
  },
  input: {
    minHeight: '2.25rem',
    padding: '0.5rem 0.75rem',
    fontSize: '0.875rem',
    borderRadius: '0.5rem',
  },
  card: {
    padding: '1.5rem',
    borderRadius: '0.75rem',
  },
}
