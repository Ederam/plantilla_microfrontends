import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { environment } from '../../enviroments/environment.development';
import { ConsultarGuiasService } from './Consultar-guias.service';

describe('ConsultarGuiasService', () => {
  let service: ConsultarGuiasService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ConsultarGuiasService],
    });

    service = TestBed.inject(ConsultarGuiasService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Asegura que no haya peticiones pendientes
  });

  it('debería realizar una solicitud GET a la URL correcta', () => {
    const guias = '123,456';
    const mockResponse = { operacionExitosa: true, data: [{ guia: '123' }] };

    service.ConsultarGuias(guias).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${environment.UrlMicroServicioConsultarGuias}ConsultarGuias?guias=123,456`);
    expect(req.request.method).toBe('GET');

    req.flush(mockResponse); // Simula la respuesta del backend
  });
});
