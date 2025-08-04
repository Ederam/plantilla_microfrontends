import { GenerarOtpService } from './generar-otp.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { of } from 'rxjs';

// Mocks necesarios para `inject()`
jest.mock('@angular/core', () => {
  const actual = jest.requireActual('@angular/core');
  return {
    ...actual,
    inject: jest.fn(),
  };
});

describe('GenerarOtpService', () => {
  let service: GenerarOtpService;
  let httpMock: { post: jest.Mock };

  beforeEach(() => {
    httpMock = { post: jest.fn() };

    // forzamos que inject() devuelva nuestro mock
    const core = require('@angular/core');
    core.inject.mockReturnValue(httpMock);

    service = new GenerarOtpService();
  });

  it('debería llamar a http.post con la URL y el body correctos', () => {
    const guid = 'abc-123';
    const guia = '987654321';
    const actor = 1;
    const medio = 2;

    const respuestaMock = { otp: '999999' };
    httpMock.post.mockReturnValue(of(respuestaMock));

    service.GenerarOtp(guid, guia, actor, medio).subscribe((respuesta) => {
      expect(respuesta).toEqual(respuestaMock);
    });

    expect(httpMock.post).toHaveBeenCalledWith(
      `${environment.UrlMicroServicioValidacion}Contacto/GenerarOtp`,
      {
        guid: guid,
        guia: guia,
        tipoPersona: actor,
        medio: medio,
      }
    );
  });
});
