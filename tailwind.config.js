/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./apps/**/*.{html,ts}'],
  theme: {
    borderRadius:{
      'xl':'10px',
      '2xl':'14px'
    },
    extend: {
      colors:{
        'font-color-inter':'#212529'
      },
      fontFamily: {
        // Fuentes personalizadas
        'pp-mori': ['PPMori'],
        ppMoriSemibold: ['PPMori-Semibold', 'sans-serif'],
        ppMoriRegular: ['PPMori-Regular', 'sans-serif'],
        ppMoriExtralight: ['PPMori-Extralight', 'sans-serif'],

        // Fuentes de uso general
        title: ['Titulos', 'sans-serif'],
        regular: ['Regular', 'sans-serif'],
        body: ['Roboto', 'sans-serif'],
      },
      backgroundImage: {
        mapa: 'url(/assets/imagenes/mapaInicial.svg)',
        mapaResponsive: 'url(/assets/imagenes/mapaResponsive.svg)',
        chatbot:'url(/assets/imagenes/chatbot.svg)',
        carrito: 'url(/assets/imagenes/Carrito.svg)',
        chevronLeft:'url(/assets/imagenes/chevron-left.svg)'
      },
      fontFamily: {
        title: ['Titulos', 'sans-serif'],
        regular: ['Regular', 'sans-serif'],
        body: ['Roboto', 'sans-serif'],        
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
