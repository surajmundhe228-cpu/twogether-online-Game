/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Space Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: {
          900: "#05060f",
          800: "#0a0d1c",
          700: "#11152a",
          600: "#191e38",
        },
        lav: {
          200: "#e6dcff",
          300: "#c3b0ff",
          400: "#b49cff",
          500: "#9d7bff",
          600: "#7c4dff",
        },
        blush: {
          300: "#ffb3dd",
          400: "#ff8fcd",
          500: "#ff6fb6",
          600: "#e94c9c",
        },
        ember: {
          400: "#ffb38a",
          500: "#ff975f",
        },
      },
      boxShadow: {
        glow: "0 0 44px -12px rgba(157, 123, 255, 0.6)",
        soft: "0 30px 70px -45px rgba(0, 0, 0, 0.9)",
        lift: "0 24px 60px -30px rgba(0, 0, 0, 0.75)",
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
