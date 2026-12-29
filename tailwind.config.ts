import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        lg: "2rem",
      },
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        "surface-2": "rgb(var(--surface-2) / <alpha-value>)",
        fg: "rgb(var(--fg) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        primary: {
          DEFAULT: "#7B2CBF",
          50: "#F6EEFC",
          100: "#EAD9F8",
          200: "#D4B2F0",
          300: "#BC87E7",
          400: "#A45CDD",
          500: "#9039D1",
          600: "#7B2CBF",
          700: "#6420A3",
          800: "#4D1880",
          900: "#37105C",
          950: "#220838",
        },
        accent: {
          DEFAULT: "#B5E74D",
          50: "#F7FDE8",
          100: "#EEFACB",
          200: "#E0F69F",
          300: "#D0F077",
          400: "#C2EB60",
          500: "#B5E74D",
          600: "#98CC32",
          700: "#77A324",
          800: "#587A1C",
          900: "#3D5515",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Comfortaa", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 20px 70px -24px rgba(123, 44, 191, 0.65)",
        "glow-sm": "0 12px 40px -18px rgba(123, 44, 191, 0.55)",
        lime: "0 16px 46px -18px rgba(181, 231, 77, 0.55)",
        soft: "0 18px 50px -28px rgba(10, 10, 10, 0.35)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "0.9" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both",
        float: "float 6s ease-in-out infinite",
        "pulse-soft": "pulse-soft 5s ease-in-out infinite",
        shimmer: "shimmer 1.8s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
