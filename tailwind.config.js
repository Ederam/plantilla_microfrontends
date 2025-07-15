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
    },
  },
  plugins: [require('daisyui')],
};
