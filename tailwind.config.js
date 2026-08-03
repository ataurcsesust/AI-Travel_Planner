/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        base: {
          950: "#07090f",
          900: "#0d1117",
          850: "#121826",
          800: "#161d2e",
          700: "#1f2942",
        },
        accent: {
          400: "#8b5cf6",
          500: "#7c3aed",
          600: "#6d28d9",
        },
        teal: {
          400: "#2dd4bf",
        },
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      backgroundImage: {
        "grid-glow":
          "radial-gradient(circle at 20% 20%, rgba(124,58,237,0.18), transparent 40%), radial-gradient(circle at 80% 0%, rgba(45,212,191,0.15), transparent 35%)",
      },
    },
  },
  plugins: [],
};
