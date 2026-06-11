/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        parchment: {
          50: "#faf5e8",
          100: "#f5ecd7",
          200: "#ece0bd",
          300: "#e0cfa0",
          400: "#d4b982",
        },
        sepia: {
          50: "#2e241b",
          100: "#251d16",
          200: "#1e1712",
          300: "#1a1410",
          400: "#14100c",
          500: "#0e0b08",
        },
        bronze: {
          400: "#d4b45c",
          500: "#c9a24a",
          600: "#a8853a",
          700: "#87692d",
        },
        forest: {
          400: "#5a806b",
          500: "#3d5c4a",
          600: "#2e4739",
          700: "#213329",
        },
      },
      fontFamily: {
        serif: ["Lora", "Georgia", "serif"],
        mono: ["JetBrains Mono", "Menlo", "monospace"],
        display: ["'Playfair Display'", "Georgia", "serif"],
      },
      backgroundImage: {
        "parchment-texture":
          "radial-gradient(ellipse at 20% 30%, rgba(201,162,74,0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 70%, rgba(61,92,74,0.06) 0%, transparent 50%)",
        noise:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        "inner-parchment":
          "inset 0 0 60px rgba(26,20,16,0.3), inset 0 0 20px rgba(201,162,74,0.1)",
        "glow-bronze": "0 0 20px rgba(201,162,74,0.3)",
        node: "0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "grow-in": "growIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        "fade-in": "fadeIn 0.5s ease-out forwards",
      },
      keyframes: {
        growIn: {
          "0%": { transform: "scale(0)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
