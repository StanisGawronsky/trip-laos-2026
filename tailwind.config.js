/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        sand: "#fef3e2",
        "sand-dark": "#fde9cc",
        ocean: "#2563a8",
        "ocean-light": "#3b82d6",
        coral: "#e8735a",
        sunshine: "#f59e0b",
      },
      height: {
        "screen-safe": "100dvh",
      },
    },
  },
  plugins: [],
};
