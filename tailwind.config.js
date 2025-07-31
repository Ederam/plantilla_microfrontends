/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './apps/**/*.{html,ts}',
    './libs/**/*.{html,ts}', // <- incluye componentes en librerías compartidas
    './projects/**/*.{html,ts}', // <- incluye otros microfrontends si los tienes
    './src/**/*.{html,ts}', // <- opción más amplia si tu código está en src/
  ],
  theme: {
    borderRadius: {
       DEFAULT: '4px',
      md: '0.375rem',
      xl: '10px',
      '2xl': '14px',
      full: '9999px',
      lg: '8px'
    },
    extend: {
      colors: {
        colorInter: '#212529',
        azulInformativo: '#035487',
        azulInicial: '#EDF4F8',
        ambar: '#B37700',
        ambarInicial: '#F7F1E5',
        rojo: '#A010303',
        rojoInicial: '#F9EEE',
        grisOscuro: '#575757',
      },
      fontFamily: {
        ppmori: ['PPMori'],
        ppMoriSemibold: ['PPMori-Semibold', 'sans-serif'],
        ppMoriExtralight: ['PPMori-Extralight', 'sans-serif'],
        ppmoriTitulos: ['Titulos'],
        ppmoriNormal: ['Normal']
      },
      fontWeight: {
        ppMoriSemibold: 600,
        ppMoriRegular: 400,
        ppMoriExtralight: 200,
      },
      borderWidth: {
        3: '3px',
      },
      backgroundImage: {
        mapa: 'url(/assets/imagenes/mapaInicial.svg)',
        mapaResponsive: 'url(/assets/imagenes/mapaResponsive.svg)',
        chatbot: 'url(/assets/imagenes/chatbot.svg)',
        carrito: 'url(/assets/imagenes/Carrito.svg)',
        cerrar: 'url(/assets/imagenes/close.svg)',
        invalido: 'url(/assets/imagenes/vector.svg)',
        chevronLeft: 'url(/assets/imagenes/chevron-left.svg)',
        chevronRight: 'url(/assets/imagenes/chevron-right.svg)',
        ubicacionCaja: 'url(/assets/imagenes/ubicacionCaja.svg)',
        circuloInformativo: 'url(/assets/imagenes/circulo-informativo.svg)',
      },
    },
  },
  plugins: [require('daisyui')],

  daisyui: {
    themes: ['light'],
  },
};