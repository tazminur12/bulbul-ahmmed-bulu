module.exports = {
  content: ["./index.html", "./assets/js/main.js"],
  theme: {
    extend: {
      colors: {
        field: { DEFAULT: "#0A3B2A", deep: "#062A1E", mid: "#12573F" },
        sun: "#F7A51C",
        henna: "#C9331A",
        mist: "#EDF4EC",
        leaf: "#C6DFCF",
      },
      fontFamily: {
        display: ['"Anek Bangla"', '"Noto Sans Bengali"', "sans-serif"],
        text: ['"Tiro Bangla"', '"Noto Serif Bengali"', "serif"],
      },
    },
  },
};
