/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./apps/**/*.{html,ts}'],
  theme: {
    extend: {
      backgroundImage: {
        mapa: 'url(/assets/imagenes/mapaInicial.svg)',
        mapaResponsive: 'url(/assets/imagenes/mapaResponsive.svg)',
      },
      fontFamily: {
        title: ['Titulos', 'sans-serif'],
        regular: ['Regular', 'sans-serif'],
        body: ['Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [require('daisyui')],
};
