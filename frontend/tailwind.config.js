/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        heading: ["Syne", "sans-serif"],
        body: ["Outfit", "sans-serif"],
        code: ["JetBrains Mono", "monospace"],
      },
      colors: {
        surface: {
          DEFAULT: "#030712",
          paper: "#0f172a",
          subtle: "#1e293b",
          hover: "#334155",
        },
        neon: {
          cyan: "#22d3ee",
          purple: "#c084fc",
          green: "#4ade80",
        },
      },
      animation: {
        "glow-pulse": "glow-pulse 2s ease-in-out infinite alternate",
        "fade-in": "fade-in 0.5s ease-out",
        "slide-up": "slide-up 0.4s ease-out",
        "slide-right": "slide-right 0.3s ease-out",
      },
      keyframes: {
        "glow-pulse": {
          "0%": { boxShadow: "0 0 5px rgba(6,182,212,0.2)" },
          "100%": { boxShadow: "0 0 20px rgba(6,182,212,0.4)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-right": {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};
