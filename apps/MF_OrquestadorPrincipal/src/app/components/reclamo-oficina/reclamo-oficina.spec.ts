import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ReclamoOficina } from './reclamo-oficina';
import { ReclamoOficinaService } from '../../Services/reclamo-oficina-service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ResultadoEntregaOficina } from '../../interfaces/resultado-entrega-oficina.interface';
import { RespuestaConsultaGuias } from '../../interfaces/consulta-guias.interface';
import { Resultado } from 'shared/src/lib/interfaces/resultado.interface';

describe('ReclamoOficina', () => {
  let component: ReclamoOficina;
  let fixture: ComponentFixture<ReclamoOficina>;
  let mockReclamoService: Partial<ReclamoOficinaService>;
  let mockMessageBusService: Partial<MessageBusService>;

  const mockResultadoEntregaOficina: ResultadoEntregaOficina = {
    nota: 'Entrega realizada el 15/12/2023 en oficina principal',
    ciudadDestino: 'Ciudad Destino Mock',
    oficina: 'Oficina Mock',
    ciudadOficina: 'Ciudad Oficina Mock',
    horario: '09:00 - 18:00',
    foto: 'mock-foto-url'
  };

  const mockRespuestaConsultaGuias: RespuestaConsultaGuias = {
    operacionExitosa: true,
    resultado: {
      idConsulta: 'test-guid-123',
      guias: [
        { numeroGuia: 123456789 }
      ]
    },
    mensaje: 'Consulta exitosa'
  };

  const mockGuidData: Resultado = {
      GUID: 'test-guid-123',
      guias: []
  };

  beforeEach(async () => {
    mockReclamoService = {
      obtenerGuiasPorConsulta: jest.fn(),
      obtenerInfoEntrega: jest.fn()
    };

    mockMessageBusService = {
      request: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ReclamoOficina],
      providers: [
        { provide: ReclamoOficinaService, useValue: mockReclamoService },
        { provide: MessageBusService, useValue: mockMessageBusService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ReclamoOficina);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize component with valid data flow', async () => {
      // Arrange
      (mockMessageBusService.request as jest.Mock).mockResolvedValue(mockGuidData);
      (mockReclamoService.obtenerGuiasPorConsulta as jest.Mock).mockReturnValue(of(mockRespuestaConsultaGuias));
      (mockReclamoService.obtenerInfoEntrega as jest.Mock).mockReturnValue(of({
        operacionExitosa: true,
        resultado: mockResultadoEntregaOficina,
        mensaje: 'Success'
      }));

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Act
      await component.ngOnInit();

      // Assert
      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_ResultadoConsulta:ready', []);
      expect(component.idConsulta).toBe('test-guid-123');
      expect(mockReclamoService.obtenerGuiasPorConsulta).toHaveBeenCalledWith('test-guid-123');
      expect(component.guia).toBe('123456789');
      expect(mockReclamoService.obtenerInfoEntrega).toHaveBeenCalledWith('123456789');
      expect(component.dataEntrega).toEqual(mockResultadoEntregaOficina);
      expect(consoleSpy).toHaveBeenCalledWith('ID Consulta recibido vía bus:', 'test-guid-123');
      
      consoleSpy.mockRestore();
    });

    it('should handle empty guias array', async () => {
      // Arrange
      const emptyGuiasResponse: RespuestaConsultaGuias = {
        operacionExitosa: true,
        resultado: { 
          idConsulta: 'test-guid-123',
          guias: [] 
        },
        mensaje: 'No guias found'
      };

    it('should handle empty guias array', async () => {
      // Arrange
      const emptyGuiasResponse: RespuestaConsultaGuias = {
        operacionExitosa: true,
        resultado: { 
          idConsulta: 'test-guid-123',
          guias: [] 
        },
        mensaje: 'No guias found'
      };

      (mockMessageBusService.request as jest.Mock).mockResolvedValue(mockGuidData);
      (mockReclamoService.obtenerGuiasPorConsulta as jest.Mock).mockReturnValue(of(emptyGuiasResponse));
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      // Act
      await component.ngOnInit();

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith('No se encontraron guías para la consulta:', 'test-guid-123');
      expect(mockReclamoService.obtenerInfoEntrega).not.toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
    });

    it('should handle operacionExitosa false in guias response', async () => {
      // Arrange
      const failedGuiasResponse: RespuestaConsultaGuias = {
        operacionExitosa: false,
        resultado: { 
          idConsulta: 'test-guid-123',
          guias: [{ numeroGuia: 123 }] 
        },
        mensaje: 'Error'
      };

    it('should handle operacionExitosa false in guias response', async () => {
      // Arrange
      const failedGuiasResponse: RespuestaConsultaGuias = {
        operacionExitosa: false,
        resultado: { 
          idConsulta: 'test-guid-123',
          guias: [{ numeroGuia: 123 }] 
        },
        mensaje: 'Error'
      };

      (mockMessageBusService.request as jest.Mock).mockResolvedValue(mockGuidData);
      (mockReclamoService.obtenerGuiasPorConsulta as jest.Mock).mockReturnValue(of(failedGuiasResponse));
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      // Act
      await component.ngOnInit();

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith('No se encontraron guías para la consulta:', 'test-guid-123');
      expect(mockReclamoService.obtenerInfoEntrega).not.toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
    });

    it('should handle failed obtenerInfoEntrega response', async () => {
      // Arrange
      (mockMessageBusService.request as jest.Mock).mockResolvedValue(mockGuidData);
      (mockReclamoService.obtenerGuiasPorConsulta as jest.Mock).mockReturnValue(of(mockRespuestaConsultaGuias));
      (mockReclamoService.obtenerInfoEntrega as jest.Mock).mockReturnValue(of({
        operacionExitosa: false,
        resultado: null,
        mensaje: 'Error obtaining delivery info'
      }));

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      // Act
      await component.ngOnInit();

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith('Respuesta no exitosa:', 'Error obtaining delivery info');
      expect(component.dataEntrega).toBeNull();
      
      consoleSpy.mockRestore();
    });

    it('should handle error in obtenerGuiasPorConsulta', async () => {
      // Arrange
      const error = new Error('Network error');
      (mockMessageBusService.request as jest.Mock).mockResolvedValue(mockGuidData);
      (mockReclamoService.obtenerGuiasPorConsulta as jest.Mock).mockReturnValue(throwError(() => error));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      // Act
      await component.ngOnInit();

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith('Error obteniendo guías por consulta:', error);
      
      consoleSpy.mockRestore();
    });

    it('should handle error in obtenerInfoEntrega', async () => {
      // Arrange
      const error = new Error('Service error');
      (mockMessageBusService.request as jest.Mock).mockResolvedValue(mockGuidData);
      (mockReclamoService.obtenerGuiasPorConsulta as jest.Mock).mockReturnValue(of(mockRespuestaConsultaGuias));
      (mockReclamoService.obtenerInfoEntrega as jest.Mock).mockReturnValue(throwError(() => error));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      // Act
      await component.ngOnInit();

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith('Error consultando oficina:', error);
      
      consoleSpy.mockRestore();
    });
  });

  describe('obtenerFechaNota', () => {
    it('should extract date from nota when present', () => {
      // Arrange
      component.dataEntrega = {
        nota: 'Entrega realizada el 15/12/2023 en oficina principal'
      } as ResultadoEntregaOficina;

      // Act
      const fecha = component.obtenerFechaNota();

      // Assert
      expect(fecha).toBe('15/12/2023');
    });

    it('should return empty string when no date pattern found', () => {
      // Arrange
      component.dataEntrega = {
        nota: 'Entrega realizada sin fecha específica'
      } as ResultadoEntregaOficina;

      // Act
      const fecha = component.obtenerFechaNota();

      // Assert
      expect(fecha).toBe('');
    });

    it('should return empty string when nota is empty', () => {
      // Arrange
      component.dataEntrega = {
        nota: ''
      } as ResultadoEntregaOficina;

      // Act
      const fecha = component.obtenerFechaNota();

      // Assert
      expect(fecha).toBe('');
    });

    it('should return empty string when dataEntrega is null', () => {
      // Arrange
      component.dataEntrega = null;

      // Act
      const fecha = component.obtenerFechaNota();

      // Assert
      expect(fecha).toBe('');
    });

    it('should return empty string when nota is undefined', () => {
      // Arrange
      component.dataEntrega = {} as ResultadoEntregaOficina;

      // Act
      const fecha = component.obtenerFechaNota();

      // Assert
      expect(fecha).toBe('');
    });

    it('should extract first date when multiple dates present', () => {
      // Arrange
      component.dataEntrega = {
        nota: 'Primera fecha 15/12/2023 y segunda fecha 16/12/2023'
      } as ResultadoEntregaOficina;

      // Act
      const fecha = component.obtenerFechaNota();

      // Assert
      expect(fecha).toBe('15/12/2023');
    });
  });

  describe('verImagen', () => {
    it('should toggle mostrarImanges from false to true', () => {
      // Arrange
      component.mostrarImanges = false;

      // Act
      component.verImagen();

      // Assert
      expect(component.mostrarImanges).toBe(true);
    });

    it('should toggle mostrarImanges from true to false', () => {
      // Arrange
      component.mostrarImanges = true;

      // Act
      component.verImagen();

      // Assert
      expect(component.mostrarImanges).toBe(false);
    });
  });

  describe('Initial State', () => {
    it('should have correct initial values', () => {
      expect(component.mostrarImanges).toBe(false);
      expect(component.dataEntrega).toBeNull();
      expect(component.idConsulta).toBeUndefined();
      expect(component.guia).toBeUndefined();
    });
  });
});