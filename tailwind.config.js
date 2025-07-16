/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./apps/**/*.{html,ts}'],
  theme: {
    extend: {
      colors:{
        'font-color-inter':'#212529'
      },
      fontFamily: {
        'pp-mori': ['PPMori'],
      },
      backgroundImage: {
        mapa: 'url(/assets/imagenes/mapaInicial.svg)',
        mapaResponsive: 'url(/assets/imagenes/mapaResponsive.svg)',
        chatbot:'url(/assets/imagenes/chatbot.svg)'
      },
      fontFamily: {
        title: ['Titulos', 'sans-serif'],
        regular: ['Regular', 'sans-serif'],
        body: ['Roboto', 'sans-serif'],
        carrito: 'url(/assets/imagenes/Carrito.svg)',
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
