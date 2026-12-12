/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // --- Legacy tokens (kept for existing components until later stages
        // replace them; do not remove while old pages still render) ---
        primary: {
          DEFAULT: "#0F172A",
          light: "#1E293B",
        },
        secondary: {
          DEFAULT: "#111827",
        },
        accent: {
          DEFAULT: "#3B82F6",
          light: "#60A5FA",
          dark: "#2563EB",
        },
        dark: {
          DEFAULT: "#020617",
          50: "#0B1120",
          100: "#0F172A",
          200: "#1E293B",
          300: "#334155",
          400: "#475569",
          500: "#64748B",
        },
        light: {
          DEFAULT: "#FFFFFF",
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
        },
        muted: {
          DEFAULT: "#94A3B8",
          light: "#64748B",
        },
        text: {
          DEFAULT: "#F8FAFC",
          dark: "#0F172A",
        },
        // --- Digital Universe tokens (design-system MD; CSS-variable backed) ---
        // Champagne primary
        universe: {
          primary: "rgb(var(--color-primary-rgb) / <alpha-value>)",
          "on-primary": "rgb(var(--color-on-primary-rgb) / <alpha-value>)",
          "primary-container": "rgb(var(--color-primary-container-rgb) / <alpha-value>)",
          "on-primary-container": "rgb(var(--color-on-primary-container-rgb) / <alpha-value>)",
          secondary: "rgb(var(--color-secondary-rgb) / <alpha-value>)",
          "on-secondary": "rgb(var(--color-on-secondary-rgb) / <alpha-value>)",
          "secondary-container": "rgb(var(--color-secondary-container-rgb) / <alpha-value>)",
          "on-secondary-container": "rgb(var(--color-on-secondary-container-rgb) / <alpha-value>)",
          tertiary: "rgb(var(--color-tertiary-rgb) / <alpha-value>)",
          "on-tertiary": "rgb(var(--color-on-tertiary-rgb) / <alpha-value>)",
          "tertiary-container": "rgb(var(--color-tertiary-container-rgb) / <alpha-value>)",
          "on-tertiary-container": "rgb(var(--color-on-tertiary-container-rgb) / <alpha-value>)",
          error: "rgb(var(--color-error-rgb) / <alpha-value>)",
          "on-error": "rgb(var(--color-on-error-rgb) / <alpha-value>)",
          "error-container": "rgb(var(--color-error-container-rgb) / <alpha-value>)",
          "on-error-container": "rgb(var(--color-on-error-container-rgb) / <alpha-value>)",
          background: "rgb(var(--color-background-rgb) / <alpha-value>)",
          "on-background": "rgb(var(--color-on-background-rgb) / <alpha-value>)",
          surface: "rgb(var(--color-surface-rgb) / <alpha-value>)",
          "surface-dim": "rgb(var(--color-surface-dim-rgb) / <alpha-value>)",
          "surface-bright": "rgb(var(--color-surface-bright-rgb) / <alpha-value>)",
          "surface-container-lowest": "rgb(var(--color-surface-container-lowest-rgb) / <alpha-value>)",
          "surface-container-low": "rgb(var(--color-surface-container-low-rgb) / <alpha-value>)",
          "surface-container": "rgb(var(--color-surface-container-rgb) / <alpha-value>)",
          "surface-container-high": "rgb(var(--color-surface-container-high-rgb) / <alpha-value>)",
          "surface-container-highest": "rgb(var(--color-surface-container-highest-rgb) / <alpha-value>)",
          "on-surface": "rgb(var(--color-on-surface-rgb) / <alpha-value>)",
          "surface-variant": "rgb(var(--color-surface-variant-rgb) / <alpha-value>)",
          "on-surface-variant": "rgb(var(--color-on-surface-variant-rgb) / <alpha-value>)",
          outline: "rgb(var(--color-outline-rgb) / <alpha-value>)",
          "outline-variant": "rgb(var(--color-outline-variant-rgb) / <alpha-value>)",
          "inverse-surface": "rgb(var(--color-inverse-surface-rgb) / <alpha-value>)",
          "inverse-on-surface": "rgb(var(--color-inverse-on-surface-rgb) / <alpha-value>)",
          "inverse-primary": "rgb(var(--color-inverse-primary-rgb) / <alpha-value>)",
          shadow: "rgb(var(--color-shadow-rgb) / <alpha-value>)",
          scrim: "rgb(var(--color-scrim-rgb) / <alpha-value>)",
        },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        code: ["var(--font-code)", "monospace"],
        // Digital Universe families
        display: ["var(--font-display)", "Georgia", "serif"],
        headline: ["var(--font-display)", "Georgia", "serif"],
        title: ["var(--font-body)", "system-ui", "sans-serif"],
        label: ["var(--font-label)", "ui-monospace", "monospace"],
      },
      fontSize: {
        // Digital Universe type scale (design-system MD). Desktop sizes;
        // mobile display sizes are applied via responsive classes in components.
        "display-lg": [
          "64px",
          { lineHeight: "70px", letterSpacing: "-0.75px", fontWeight: "500" },
        ],
        "display-lg-mobile": [
          "32px",
          { lineHeight: "38px", letterSpacing: "-0.4px", fontWeight: "500" },
        ],
        "display-md": [
          "48px",
          { lineHeight: "54px", letterSpacing: "-0.5px", fontWeight: "500" },
        ],
        "display-md-mobile": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "500" },
        ],
        "headline-lg": [
          "36px",
          { lineHeight: "42px", letterSpacing: "-0.25px", fontWeight: "600" },
        ],
        "headline-lg-mobile": [
          "26px",
          { lineHeight: "32px", letterSpacing: "-0.15px", fontWeight: "600" },
        ],
        "headline-md": [
          "28px",
          { lineHeight: "34px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-lg": [
          "20px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "700" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0.1px", fontWeight: "700" },
        ],
        "body-lg": [
          "18px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "15px",
          { lineHeight: "24px", letterSpacing: "0.1px", fontWeight: "400" },
        ],
        "body-sm": [
          "13px",
          { lineHeight: "20px", letterSpacing: "0.15px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0.4px", fontWeight: "700" },
        ],
        "label-md": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.6px", fontWeight: "500" },
        ],
        "label-sm": [
          "11px",
          { lineHeight: "14px", letterSpacing: "0.8px", fontWeight: "400" },
        ],
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "48px",
        "page-margin": "24px",
      },
      maxWidth: {
        universe: "1184px",
        "universe-outer": "1280px",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        xl: "24px",
        full: "9999px",
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "320ms",
        "orbital-drift": "600ms",
      },
      transitionDelay: {
        "state-change": "0ms",
        "surface-enter": "0ms",
        "orbital-drift": "0ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "orbital-drift": "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      animation: {
        "fade-up": "fadeUp 0.6s ease-out forwards",
        "fade-in": "fadeIn 0.6s ease-out forwards",
        "slide-in": "slideIn 0.6s ease-out forwards",
        float: "float 6s ease-in-out infinite",
        "float-delayed": "float 6s ease-in-out 2s infinite",
        glow: "glow 2s ease-in-out infinite alternate",
        "spin-slow": "spin 8s linear infinite",
        // Digital Universe: star twinkle (opacity only) and gentle orbital drift
        // (transform only). Both are neutered under prefers-reduced-motion.
        twinkle: "twinkle 4s ease-in-out infinite",
        "surface-enter": "surfaceEnter 320ms cubic-bezier(0.2, 0, 0, 1) both",
        "orbital-drift": "orbitalDrift 600ms cubic-bezier(0.22, 1, 0.36, 1) both",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-30px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(59, 130, 246, 0.5), 0 0 10px rgba(59, 130, 246, 0.3)" },
          "100%": { boxShadow: "0 0 20px rgba(59, 130, 246, 0.6), 0 0 40px rgba(59, 130, 246, 0.4)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.25" },
          "50%": { opacity: "1" },
        },
        surfaceEnter: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        orbitalDrift: {
          "0%": { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
