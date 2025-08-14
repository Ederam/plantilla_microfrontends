import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { ConsultarGuiasDetalleService } from './consultar-guias-detalle-service';
import { environment } from '../../environments/environment';
import { ResponseGuiasDetalle } from 'shared/src/lib/interfaces/response-guia-detalle.interface';

describe('ConsultarGuiasDetalleService', () => {
  let service: ConsultarGuiasDetalleService;
  let httpMock: jest.Mocked<HttpClient>;

  beforeEach(() => {
    const httpClientSpy = {
      post: jest.fn()
    } as unknown as jest.Mocked<HttpClient>;

    TestBed.configureTestingModule({
      providers: [
        ConsultarGuiasDetalleService,
        { provide: HttpClient, useValue: httpClientSpy }
      ]
    });

    service = TestBed.inject(ConsultarGuiasDetalleService);
    httpMock = TestBed.inject(HttpClient) as jest.Mocked<HttpClient>;
  });

  it('debería llamar a HttpClient.post con la URL y payload correctos', (done) => {
    const mockResponse: ResponseGuiasDetalle = {
      // propiedades mínimas simuladas según tu interfaz
      operacionExitosa: false,
      mensaje: 'Entregado'
    } as ResponseGuiasDetalle;

    httpMock.post.mockReturnValue(of(mockResponse));

    const idConsulta = 'abc';
    const numeroGuia = '123';
    const expectedUrl = `${environment.baseUrlConsultaGuias}/InformacionDetallada/InformacionDetallada`;

    service.getGuiasDetalle(idConsulta, numeroGuia).subscribe((resp: ResponseGuiasDetalle) => {
      expect(resp).toEqual(mockResponse);
      expect(httpMock.post).toHaveBeenCalledWith(expectedUrl, {
        idConsulta,
        numeroGuia
      });
      done();
    });
  });
});
