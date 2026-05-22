/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#F8F7FF",
          100: "#ECE6FF",
          500: "#7B57DF",
          600: "#6C3FD4",
          700: "#5830B3",
          950: "#1E103E"
        },
        accent: {
          500: "#D946A8"
        },
        veg: {
          500: "#1D9E75"
        },
        danger: {
          500: "#E24B4A"
        }
      },
      boxShadow: {
        soft: "0 16px 45px rgba(25, 18, 62, 0.10)"
      }
    }
  },
  plugins: []
};
