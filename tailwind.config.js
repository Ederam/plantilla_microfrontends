/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./apps/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        colorInter: '#212529',
        azulInformativo: '#035487',
        azulInicial: '#EDF4F8',
        ambar: '#B37700',
        ambarInicial: '#F7F1E5',
        rojo: '#A010303',
        rojoInicial: '#F9EEE',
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
    themes: ['light'],
  },
};
