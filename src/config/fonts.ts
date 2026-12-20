
/**
 * Main Website Font Configuration
 *
 * Astro.js + Vite + Tailwind CSS v4
 *
 * Features:
 * - Locally hosted Geist Variable font
 * - WOFF2 font support
 * - Variable font weights (100-900)
 * - No external Google Fonts requests
 * - Tailwind CSS variable support
 * - Compatible with Astro + TypeScript
 *
 * Note:
 * Geist is imported through global.css.
 * No duplicate font import is required here.
 */

// Main font configuration
export const fontSans = {
  variable: "--font-sans",
  className: "font-sans",
  family: '"Geist Variable", sans-serif',
  display: "swap",
} as const;

// Font CSS variables
export const fontVariables = {
  "--font-sans": '"Geist Variable", sans-serif',
  "--font-heading": '"Geist Variable", sans-serif',
} as const;

// Supported variable font weights
export const fontWeights = {
  thin: 100,
  extraLight: 200,
  light: 300,
  regular: 400,
  medium: 500,
  semiBold: 600,
  bold: 700,
  extraBold: 800,
  black: 900,
} as const;
