import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ReclamoOficinaService } from './reclamo-oficina-service';
import { RespuestaConsultaGuias } from '../interfaces/consulta-guias.interface';
import { RespuestaEntrega } from '../interfaces/respuesta-entrega-oficina.interface';
import { environment } from '../../../environments/environment';

describe('ReclamoOficinaService', () => {
  let service: ReclamoOficinaService;
  let httpMock: HttpTestingController;

  const mockEnvironment = {
    baseUrlConsultaReclamoOficina: 'https://api.test.com/reclamo/',
    baseUrlConsultaGuias: 'https://api.test.com/guias/'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ReclamoOficinaService]
    });

    service = TestBed.inject(ReclamoOficinaService);
    httpMock = TestBed.inject(HttpTestingController);

    // Mock del environment
    Object.defineProperty(environment, 'baseUrlConsultaReclamoOficina', {
      value: mockEnvironment.baseUrlConsultaReclamoOficina,
      writable: true
    });
    Object.defineProperty(environment, 'baseUrlConsultaGuias', {
      value: mockEnvironment.baseUrlConsultaGuias,
      writable: true
    });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('obtenerGuiasPorConsulta', () => {
    it('should fetch guias by consulta id successfully', () => {
      // Arrange
      const idConsulta = 'test-consulta-123';
      const mockResponse: RespuestaConsultaGuias = {
        operacionExitosa: true,
        resultado: {
          idConsulta: idConsulta,
          guias: [
            { numeroGuia: 123456789 },
            { numeroGuia: 987654321 }
          ]
        },
        mensaje: 'Consulta exitosa'
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Act
      service.obtenerGuiasPorConsulta(idConsulta).subscribe(response => {
        // Assert
        expect(response).toEqual(mockResponse);
        expect(response.operacionExitosa).toBe(true);
        expect(response.resultado.guias).toHaveLength(2);
        expect(response.resultado.idConsulta).toBe(idConsulta);
      });

      // Assert HTTP call
      const expectedUrl = `${mockEnvironment.baseUrlConsultaGuias}ResultadoConsulta/ConsultarGuias`;
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ idConsulta: idConsulta });
      expect(consoleSpy).toHaveBeenCalledWith('Consultando guías para idConsulta:', idConsulta);

      // Provide response
      req.flush(mockResponse);

      consoleSpy.mockRestore();
    });

    it('should handle failed response', () => {
      // Arrange
      const idConsulta = 'test-consulta-failed';
      const mockResponse: RespuestaConsultaGuias = {
        operacionExitosa: false,
        resultado: {
          idConsulta: idConsulta,
          guias: []
        },
        mensaje: 'Error en la consulta'
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Act
      service.obtenerGuiasPorConsulta(idConsulta).subscribe(response => {
        // Assert
        expect(response).toEqual(mockResponse);
        expect(response.operacionExitosa).toBe(false);
        expect(response.resultado.guias).toHaveLength(0);
        expect(response.mensaje).toBe('Error en la consulta');
      });

      // Assert HTTP call
      const expectedUrl = `${mockEnvironment.baseUrlConsultaGuias}ResultadoConsulta/ConsultarGuias`;
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ idConsulta: idConsulta });

      req.flush(mockResponse);

      consoleSpy.mockRestore();
    });

    it('should handle HTTP error', () => {
      // Arrange
      const idConsulta = 'test-consulta-error';
      const errorMessage = 'Network error';

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Act & Assert
      service.obtenerGuiasPorConsulta(idConsulta).subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.status).toBe(500);
          expect(error.statusText).toBe('Server Error');
        }
      });

      const req = httpMock.expectOne(`${mockEnvironment.baseUrlConsultaGuias}ResultadoConsulta/ConsultarGuias`);
      req.flush(errorMessage, { status: 500, statusText: 'Server Error' });

      consoleSpy.mockRestore();
    });
  });

  describe('obtenerInfoEntrega', () => {
    it('should fetch delivery info successfully', () => {
      // Arrange
      const numeroGuia = '123456789';
      const mockResponse: RespuestaEntrega = {
          operacionExitosa: true,
          resultado: {
              nota: 'Entrega realizada el 15/12/2023 en oficina principal',
              ciudadDestino: '',
              oficina: '',
              ciudadOficina: '',
              horario: '',
              foto: ''
          },
          mensaje: 'Información obtenida exitosamente',
          errores: []
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Act
      service.obtenerInfoEntrega(numeroGuia).subscribe(response => {
        // Assert
        expect(response).toEqual(mockResponse);
        expect(response.operacionExitosa).toBe(true);
        expect(response.resultado?.nota).toContain('15/12/2023');
      });

      // Assert HTTP call
      const expectedUrl = `${mockEnvironment.baseUrlConsultaReclamoOficina}ReclamarEnOficina?numeroGuia=${numeroGuia}`;
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('GET');
      expect(consoleSpy).toHaveBeenCalledWith('Consultando información de entrega para guía:', numeroGuia);

      req.flush(mockResponse);

      consoleSpy.mockRestore();
    });

    it('should handle failed delivery info response', () => {
      // Arrange
      const numeroGuia = '999999999';
      const mockResponse: RespuestaEntrega = {
          operacionExitosa: false,
          resultado: null,
          mensaje: 'Guía no encontrada',
          errores: []
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Act
      service.obtenerInfoEntrega(numeroGuia).subscribe(response => {
        // Assert
        expect(response).toEqual(mockResponse);
        expect(response.operacionExitosa).toBe(false);
        expect(response.resultado).toBeNull();
        expect(response.mensaje).toBe('Guía no encontrada');
      });

      // Assert HTTP call
      const expectedUrl = `${mockEnvironment.baseUrlConsultaReclamoOficina}ReclamarEnOficina?numeroGuia=${numeroGuia}`;
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('GET');

      req.flush(mockResponse);

      consoleSpy.mockRestore();
    });

    it('should handle HTTP error for delivery info', () => {
      // Arrange
      const numeroGuia = '123456789';
      const errorMessage = 'Service unavailable';

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Act & Assert
      service.obtenerInfoEntrega(numeroGuia).subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.status).toBe(503);
          expect(error.statusText).toBe('Service Unavailable');
        }
      });

      const req = httpMock.expectOne(`${mockEnvironment.baseUrlConsultaReclamoOficina}ReclamarEnOficina?numeroGuia=${numeroGuia}`);
      req.flush(errorMessage, { status: 503, statusText: 'Service Unavailable' });

      consoleSpy.mockRestore();
    });

    it('should handle empty numeroGuia', () => {
      // Arrange
      const numeroGuia = '';
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Act
      service.obtenerInfoEntrega(numeroGuia).subscribe();

      // Assert HTTP call
      const expectedUrl = `${mockEnvironment.baseUrlConsultaReclamoOficina}ReclamarEnOficina?numeroGuia=`;
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('GET');
      expect(consoleSpy).toHaveBeenCalledWith('Consultando información de entrega para guía:', '');

      req.flush({ operacionExitosa: false, resultado: null, mensaje: 'Número de guía vacío' });

      consoleSpy.mockRestore();
    });
  });

  describe('Edge Cases', () => {
    it('should handle null idConsulta in obtenerGuiasPorConsulta', () => {
      // Arrange
      const idConsulta = null as any;
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Act
      service.obtenerGuiasPorConsulta(idConsulta).subscribe();

      // Assert
      const req = httpMock.expectOne(`${mockEnvironment.baseUrlConsultaGuias}ResultadoConsulta/ConsultarGuias`);
      expect(req.request.body).toEqual({ idConsulta: null });

      req.flush({ operacionExitosa: false, resultado: { idConsulta: null, guias: [] }, mensaje: 'ID inválido' });

      consoleSpy.mockRestore();
    });

    it('should handle undefined numeroGuia in obtenerInfoEntrega', () => {
      // Arrange
      const numeroGuia = undefined as any;
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Act
      service.obtenerInfoEntrega(numeroGuia).subscribe();

      // Assert
      const req = httpMock.expectOne(`${mockEnvironment.baseUrlConsultaReclamoOficina}ReclamarEnOficina?numeroGuia=undefined`);
      expect(req.request.method).toBe('GET');

      req.flush({ operacionExitosa: false, resultado: null, mensaje: 'Número de guía inválido' });

      consoleSpy.mockRestore();
    });
  });
});