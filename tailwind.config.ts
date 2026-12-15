import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#ecfdf7",
          100: "#d1fae9",
          200: "#a7f3d3",
          300: "#6ee7b9",
          400: "#34d399",
          500: "#10a37a",
          600: "#0b8a67",
          700: "#0a6f54",
          800: "#0b5845",
          900: "#0a4839",
          950: "#04281f",
        },
        ink: {
          50: "#f6f7f9",
          100: "#eceef2",
          200: "#d6dbe3",
          300: "#b3bcc9",
          400: "#8a97aa",
          500: "#6b7a90",
          600: "#566277",
          700: "#465061",
          800: "#3c4452",
          900: "#353b46",
          950: "#1f232b",
        },
        surface: {
          DEFAULT: "#f7f8fa",
          card: "#ffffff",
          muted: "#f2f4f7",
        },
        leaf: {
          50: "#ecfdf7",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#059669",
          600: "#007a4d",
          700: "#006b43",
          800: "#065f46",
          900: "#064e3b",
          950: "#022c22",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,0.04), 0 6px 16px rgba(16,24,40,0.04)",
        soft: "0 2px 8px rgba(16,24,40,0.06)",
        ambient: "0 24px 60px -15px rgba(25,27,35,0.10), 0 4px 16px -4px rgba(0,122,77,0.10)",
        "ambient-lg": "0 32px 80px -20px rgba(25,27,35,0.14), 0 8px 24px -6px rgba(0,122,77,0.12)",
        glow: "0 0 0 0 rgba(0,122,77,0.0), 0 12px 28px -8px rgba(0,122,77,0.45)",
      },
      borderRadius: {
        xl: "14px",
        "2xl": "18px",
        "3xl": "24px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-12px) rotate(2deg)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.06)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-120%) skewX(-18deg)" },
          "100%": { transform: "translateX(220%) skewX(-18deg)" },
        },
        "hero-pop": {
          "0%": { opacity: "0", transform: "translateY(18px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in": "fade-in 0.6s ease-out both",
        float: "float 5s ease-in-out infinite",
        "float-slow": "float-slow 7s ease-in-out infinite",
        "pulse-soft": "pulse-soft 3.2s ease-in-out infinite",
        shimmer: "shimmer 1.1s ease-in-out",
        "hero-pop": "hero-pop 0.8s cubic-bezier(0.16,1,0.3,1) both",
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
