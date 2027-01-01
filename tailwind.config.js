export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: { wall: "#0f1c19", case: "#172a25", paper: "#ede6d6", brass: "#d0aa60", sage: "#9bb3a7" },
      fontFamily: { display: ["Fraunces", "Georgia", "serif"], body: ["Instrument Sans", "system-ui", "sans-serif"] },
    },
  },
};