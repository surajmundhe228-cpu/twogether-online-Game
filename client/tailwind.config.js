/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Outfit", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["'Plus Jakarta Sans'", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        grape: {
          50: "#f5f0ff",
          100: "#ede4ff",
          200: "#dccbff",
          300: "#c3a4ff",
          400: "#a878ff",
          500: "#8b5cf6",
          600: "#7435e8",
          700: "#6225c9",
          800: "#5120a3",
          900: "#431d82",
        },
        blush: {
          300: "#ffb3dd",
          400: "#ff86c8",
          500: "#f95fae",
          600: "#e93c94",
        },
        night: {
          800: "#1a1133",
          900: "#120a26",
          950: "#0a0616",
        },
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(168, 85, 247, 0.55)",
        soft: "0 20px 60px -30px rgba(10, 6, 22, 0.9)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        pop: {
          "0%": { transform: "scale(0.9)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.85)", opacity: "0.7" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        pop: "pop 0.25s ease-out",
        shimmer: "shimmer 1.8s linear infinite",
        pulseRing: "pulseRing 2.4s ease-out infinite",
      },
    },
  },
  plugins: [],
};
