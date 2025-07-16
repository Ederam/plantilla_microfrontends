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
        ppMoriSemibold: ['PPMori-Semibold','sans-serif']
      },
    },
  },
  plugins: [require('daisyui')],

  daisyui: {
    themes: ["light"]
  },
};
