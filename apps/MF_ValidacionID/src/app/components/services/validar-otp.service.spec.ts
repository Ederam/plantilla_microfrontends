import { ValidarOtpService } from './validar-otp.service';
import { HttpClient } from '@angular/common/http';
import { ValidacionService } from '../validacion/validacion.service';
import { environment } from '../../../environments/environment.development';
import { of } from 'rxjs';

// Mockeamos @angular/core para interceptar inject()
jest.mock('@angular/core', () => {
  const actual = jest.requireActual('@angular/core');
  return {
    ...actual,
    inject: jest.fn(),
  };
});

describe('ValidarOtpService', () => {
  let service: ValidarOtpService;
  let httpMock: { post: jest.Mock };
  let validacionServiceMock: Partial<ValidacionService>;

  beforeEach(() => {
    httpMock = { post: jest.fn() };
    validacionServiceMock = {}; // Si quieres testear comportamiento con esta dependencia luego, la puedes extender

    const core = require('@angular/core');
    (core.inject as jest.Mock).mockImplementation((token: any) => {
      if (token === HttpClient) return httpMock;
      if (token === ValidacionService) return validacionServiceMock;
      return null;
    });

    service = new ValidarOtpService();
  });

  it('debería llamar a http.post con la URL y el body correcto', () => {
    const guid = 'guid123';
    const guia = 'guia456';
    const actor = 1;
    const medio = 2;
    const otp = '123456';

    const mockRespuesta = { validacionExitosa: true };
    httpMock.post.mockReturnValue(of(mockRespuesta));

    service.ValidarOtp(guid, guia, actor, medio, otp).subscribe((resp) => {
      expect(resp).toEqual(mockRespuesta);
    });

    expect(httpMock.post).toHaveBeenCalledWith(
      `${environment.UrlMicroServicioValidacion}Contacto/ValidarOtp`,
      {
        otp: otp,
        guid: guid,
        guia: guia,
        tipoPersona: actor,
        medio: medio,
      }
    );
  });
});
