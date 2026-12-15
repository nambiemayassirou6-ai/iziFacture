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
          950: "#04281f"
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
          950: "#1f232b"
        },
        surface: {
          DEFAULT: "#f7f8fa",
          card: "#ffffff",
          muted: "#f2f4f7"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"]
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,0.04), 0 6px 16px rgba(16,24,40,0.04)",
        soft: "0 2px 8px rgba(16,24,40,0.06)"
      },
      borderRadius: {
        xl: "14px",
        "2xl": "18px"
      }
    }
  },
  plugins: []
};

export default config;
