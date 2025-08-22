export const environment = {
  baseUrlConsultaGuias: 'http://localhost:5245/ConsultaGuiasSTE/api/v1',
  baseUrlConsultaReclamoOficina:
    'http://localhost:5246/serviciostracking/api/v1',
  baseUrlDevueltoRemitente: 'http://localhost:5246/serviciostracking/api/v1',
  baseUrlIntentoEntrega: 'http://localhost:5246/serviciostracking/api/v1',
  baseUrlMSEvidencias: 'http://localhost:5250/Evidencias/api/v1/',
  UrlMicroServicioEvidenciasImagen_Old:
    'http://localhost:5250/Evidencias/api/v1/Imagenes/ObtenerImagen?numeroGuia',
  _UrlMicroServicioEvidenciasImagen:
    'http://localhost:5250/Evidencias/api/v1/Imagenes/ObtenerImagen?numeroGuia',
  preguia: {
    preGuiaMensajeInicial:
      'La guía que generaste está pendiente de validación, iniciaremos el proceso cuando el envío sea admitido por nuestro sistema.',
    preGuiaMensajeFecha:
      'Recibimos tu envío en horario adicional, la fecha estimada de entrega es',
    preGuiaValidacionHora: 16,
  },
};
