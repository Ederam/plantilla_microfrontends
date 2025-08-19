export const environment = 
{
    url:{
        baseUrlConsultaGuias: 'http://localhost:5245',
        baseUrlConsultaTracking:'http://localhost:5246'
    },
    path:{
        obtenerConsultaGuiasPath:'/ConsultaGuiasSTE/api/v1',
        obtenerConsultaTrackingPath:'/serviciostracking/api/v1'
    },
    subPath:{
        consultaGuias:'/ResultadoConsulta/ConsultarGuias',
        novedadesRuta:'/NovedadesRuta/ObtenerNovedadRuta'
    },
    query:{
        obtenerNovedadesRutaQuery:'?NumeroGuia='
    },
    estados:{
        estadoNovedad: 'Novedad',
        estadoViajando: 'Viajando'
    }
    
};
