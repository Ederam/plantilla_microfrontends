/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './apps/MF_ResultadosConsulta/src/**/*.{html,ts}', 
    './libs/**/*.{html,ts}'
  ],
  theme: {
    extend: {},
  },
  plugins: [require("daisyui")], 
};
