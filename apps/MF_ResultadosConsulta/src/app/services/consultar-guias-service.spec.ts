import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { ResponseGuias } from 'shared/src/lib/interfaces/response-guias.interface';
import { ConsultarGuiasService } from './consultar-guias-service';

describe('ConsultarGuiasService', () => {
  let service: ConsultarGuiasService;
  let httpMock: jest.Mocked<HttpClient>;

  beforeEach(() => {
    const httpClientSpy = {
      post: jest.fn()
    } as unknown as jest.Mocked<HttpClient>;

    TestBed.configureTestingModule({
      providers: [
        ConsultarGuiasService,
        { provide: HttpClient, useValue: httpClientSpy }
      ]
    });

    service = TestBed.inject(ConsultarGuiasService);
    httpMock = TestBed.inject(HttpClient) as jest.Mocked<HttpClient>;
  });

  it('debería llamar HttpClient.post con la URL y payload correctos', (done) => {
    const mockResponse: ResponseGuias = {
      // Simulación de propiedades mínimas de tu interfaz
      total: 1,
      guias: [{ numeroGuia: '123', estado: 'Entregado' }]
    } as unknown as ResponseGuias;

    httpMock.post.mockReturnValue(of(mockResponse));

    const idConsulta = 'abc123';
    const expectedUrl = `${environment.baseUrlConsultaGuias}/ResultadoConsulta/ConsultarGuias`;

    service.getGuias(idConsulta).subscribe((resp: ResponseGuias) => {
      expect(resp).toEqual(mockResponse);
      expect(httpMock.post).toHaveBeenCalledWith(expectedUrl, { idConsulta });
      done();
    });
  });
});
