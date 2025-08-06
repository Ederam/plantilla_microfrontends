import { ConsultarMediosService } from './consultar-medios.service';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment.development';

describe('ConsultarMediosService', () => {
  let service: ConsultarMediosService;
  let httpMock: { post: jest.Mock };

  beforeEach(() => {
    httpMock = { post: jest.fn() };

    service = new ConsultarMediosService(httpMock as unknown as HttpClient);
  });

  it('debería llamar a http.post con la URL y el body correctos', () => {
    const guid = 'abc-123';
    const guia = '987654321';
    const actor = 1;

    const respuestaEsperada = { resultado: 'ok' };
    httpMock.post.mockReturnValue(of(respuestaEsperada));

    service.ConsultarMedios(guid, guia, actor).subscribe((respuesta) => {
      expect(respuesta).toEqual(respuestaEsperada);
    });

    expect(httpMock.post).toHaveBeenCalledWith(
      `${environment.UrlMicroServicioValidacion}Contacto/ConsultarContacto`,
      {
        guid: guid,
        guia: guia,
        tipoPersona: actor,
      }
    );
  });
});
