/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#253759",
        teal: "#466273",
        "teal-light": "#c0d9d9",
        gold: "#ffc121",
        gray: "#b0babf",
      },
      fontFamily: {
        marcellus: ["Marcellus", "serif"],
        "film-noir": ["Film Noir Adventure", "cursive"],
        almendra: ["Almendra", "serif"],
        courier: ["Courier Prime", "monospace"],
      },
      screens: {
        mobile: "917px",
      },
    },
  },
  plugins: [],
};
