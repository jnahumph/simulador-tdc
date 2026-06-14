/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#10201d",
        mint: "#0f766e",
        jade: "#14b8a6",
        coral: "#c2410c",
        maize: "#facc15",
        skywash: "#ecfeff",
        paper: "#f7faf8",
      },
      boxShadow: {
        soft: "0 18px 50px rgba(16, 32, 29, 0.08)",
        lift: "0 24px 70px rgba(16, 32, 29, 0.12)",
      },
    },
  },
  plugins: [],
};
