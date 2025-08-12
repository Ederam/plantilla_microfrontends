// 📄 reclamo-oficina.spec.ts
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ReclamoOficina } from './reclamo-oficina';

import { ReclamoOficinaService } from '../../Services/reclamo-oficina-service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ResultadoEntregaOficina } from '../../interfaces/resultado-entrega-oficina.interface';
import { RespuestaConsultaGuias } from '../../interfaces/consulta-guias.interface';
import { Resultado } from 'shared/src/lib/interfaces/resultado.interface';

describe('ReclamoOficina', () => {
  let fixture: ComponentFixture<ReclamoOficina>;
  let component: ReclamoOficina;

  // usamos "any" para facilitar los mocks
  let mockReclamoService: any;
  let mockMessageBusService: any;

  const mockResultadoEntregaOficina: ResultadoEntregaOficina = {
    nota: 'Entrega realizada el 15/12/2023 en oficina principal',
    ciudadDestino: 'Ciudad Destino Mock',
    oficina: 'Oficina Mock',
    ciudadOficina: 'Ciudad Oficina Mock',
    horario: '09:00 - 18:00',
    foto: 'mock-foto-url',
  };

  const mockRespuestaConsultaGuias: RespuestaConsultaGuias = {
    operacionExitosa: true,
    resultado: {
      idConsulta: 'test-guid-123',
      guias: [{ numeroGuia: 123456789 }],
    },
    mensaje: 'Consulta exitosa',
  };

  const mockGuidData: Resultado = {
    GUID: 'test-guid-123',
    guias: [],
  };

  beforeEach(async () => {
    mockReclamoService = {
      obtenerGuiasPorConsulta: jest.fn(),
      obtenerInfoEntrega: jest.fn(),
    };

    mockMessageBusService = {
      request: jest.fn(),
      handle: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ReclamoOficina],
      providers: [
        { provide: ReclamoOficinaService, useValue: mockReclamoService },
        { provide: MessageBusService, useValue: mockMessageBusService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ReclamoOficina);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('flujo OK: obtiene GUID, carga guías y detalle', async () => {
      mockMessageBusService.request.mockResolvedValue(mockGuidData);
      mockReclamoService.obtenerGuiasPorConsulta.mockReturnValue(
        of(mockRespuestaConsultaGuias)
      );
      mockReclamoService.obtenerInfoEntrega.mockReturnValue(
        of({ operacionExitosa: true, resultado: mockResultadoEntregaOficina, mensaje: 'Success' })
      );

      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      await component.ngOnInit();

      // obtiene el GUID
      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_ResultadoConsulta:ready', []);
      expect(component.idConsulta).toBe('test-guid-123');

      // se consultan guías por consulta
      expect(mockReclamoService.obtenerGuiasPorConsulta).toHaveBeenCalledWith('test-guid-123');

      // si no hay guía previa por bus, toma la primera
      expect(component.guia).toBe('123456789');

      // carga el detalle de entrega
      expect(mockReclamoService.obtenerInfoEntrega).toHaveBeenCalledWith('123456789');
      expect(component.dataEntrega).toEqual(mockResultadoEntregaOficina);

      // el componente hace un console.log cuando actualiza info
      expect(logSpy).toHaveBeenCalledWith('Info de entrega actualizada:', mockResultadoEntregaOficina);
      logSpy.mockRestore();
    });

    it('handler de bus: debe registrar y, al invocarlo, cargar por la guía del payload', async () => {
      // Evitamos que el flujo de "primera guía" pise nuestra prueba
      mockMessageBusService.request.mockResolvedValue(mockGuidData);
      mockReclamoService.obtenerGuiasPorConsulta.mockReturnValue(
        of({ operacionExitosa: false, resultado: { idConsulta: 'test-guid-123', guias: [] }, mensaje: 'Error' })
      );
      mockReclamoService.obtenerInfoEntrega.mockReturnValue(
        of({ operacionExitosa: true, resultado: mockResultadoEntregaOficina, mensaje: 'Success' })
      );

      await component.ngOnInit();

      // se registró el handler
      expect(mockMessageBusService.handle).toHaveBeenCalledWith(
        'Reclamo-Oficina:validEstGuia',
        expect.any(Function)
      );

      const cb = (mockMessageBusService.handle as jest.Mock).mock.calls[0][1] as (p: any) => Promise<any> | any;

      // reseteamos el mock para validar sólo la llamada por el payload
      mockReclamoService.obtenerInfoEntrega.mockClear();

      await cb({ data: { guia: '98765' } });

      expect(component.guia).toBe('98765');
      expect(mockReclamoService.obtenerInfoEntrega).toHaveBeenCalledWith('98765');
    });

    it('cuando guías está vacío: muestra warning y no llama obtenerInfoEntrega', async () => {
      const emptyGuiasResponse: RespuestaConsultaGuias = {
        operacionExitosa: true,
        resultado: { idConsulta: 'test-guid-123', guias: [] },
        mensaje: 'No guias found',
      };

      mockMessageBusService.request.mockResolvedValue(mockGuidData);
      mockReclamoService.obtenerGuiasPorConsulta.mockReturnValue(of(emptyGuiasResponse));

      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      await component.ngOnInit();

      expect(warnSpy).toHaveBeenCalledWith('No se encontraron guías para la consulta:', 'test-guid-123');
      expect(mockReclamoService.obtenerInfoEntrega).not.toHaveBeenCalled();
      warnSpy.mockRestore();
    });

    it('cuando operacionExitosa=false en guías: warning y no llama obtenerInfoEntrega', async () => {
      const failedGuiasResponse: RespuestaConsultaGuias = {
        operacionExitosa: false,
        resultado: { idConsulta: 'test-guid-123', guias: [{ numeroGuia: 123 }] },
        mensaje: 'Error',
      };

      mockMessageBusService.request.mockResolvedValue(mockGuidData);
      mockReclamoService.obtenerGuiasPorConsulta.mockReturnValue(of(failedGuiasResponse));

      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      await component.ngOnInit();

      expect(warnSpy).toHaveBeenCalledWith('No se encontraron guías para la consulta:', 'test-guid-123');
      expect(mockReclamoService.obtenerInfoEntrega).not.toHaveBeenCalled();
      warnSpy.mockRestore();
    });

    it('cuando obtenerInfoEntrega devuelve operacionExitosa=false: warning y dataEntrega sigue null', async () => {
      mockMessageBusService.request.mockResolvedValue(mockGuidData);
      mockReclamoService.obtenerGuiasPorConsulta.mockReturnValue(of(mockRespuestaConsultaGuias));
      mockReclamoService.obtenerInfoEntrega.mockReturnValue(
        of({ operacionExitosa: false, resultado: null, mensaje: 'Error obtaining delivery info' })
      );

      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      await component.ngOnInit();

      expect(warnSpy).toHaveBeenCalledWith('Respuesta no exitosa:', 'Error obtaining delivery info');
      expect(component.dataEntrega).toBeNull();
      warnSpy.mockRestore();
    });

    it('error en obtenerGuiasPorConsulta: loguea error', async () => {
      const error = new Error('Network error');
      mockMessageBusService.request.mockResolvedValue(mockGuidData);
      mockReclamoService.obtenerGuiasPorConsulta.mockReturnValue(throwError(() => error));

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      await component.ngOnInit();

      expect(errSpy).toHaveBeenCalledWith('Error obteniendo guías por consulta:', error);
      errSpy.mockRestore();
    });

    it('error en obtenerInfoEntrega: loguea error', async () => {
      const error = new Error('Service error');
      mockMessageBusService.request.mockResolvedValue(mockGuidData);
      mockReclamoService.obtenerGuiasPorConsulta.mockReturnValue(of(mockRespuestaConsultaGuias));
      mockReclamoService.obtenerInfoEntrega.mockReturnValue(throwError(() => error));

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      await component.ngOnInit();

      expect(errSpy).toHaveBeenCalledWith('Error consultando oficina:', error);
      errSpy.mockRestore();
    });
  });

  describe('obtenerFechaNota', () => {
    it('extrae fecha cuando está presente', () => {
      component.dataEntrega = {
        nota: 'Entrega realizada el 15/12/2023 en oficina principal',
      } as ResultadoEntregaOficina;
      expect(component.obtenerFechaNota()).toBe('15/12/2023');
    });

    it('devuelve "" cuando no hay patrón de fecha', () => {
      component.dataEntrega = { nota: 'Entrega sin fecha' } as ResultadoEntregaOficina;
      expect(component.obtenerFechaNota()).toBe('');
    });

    it('devuelve "" cuando nota está vacía', () => {
      component.dataEntrega = { nota: '' } as ResultadoEntregaOficina;
      expect(component.obtenerFechaNota()).toBe('');
    });

    it('devuelve "" cuando dataEntrega es null', () => {
      component.dataEntrega = null;
      expect(component.obtenerFechaNota()).toBe('');
    });

    it('devuelve "" cuando nota es undefined', () => {
      component.dataEntrega = {} as ResultadoEntregaOficina;
      expect(component.obtenerFechaNota()).toBe('');
    });

    it('si hay múltiples fechas, toma la primera', () => {
      component.dataEntrega = {
        nota: 'Primera fecha 15/12/2023 y segunda fecha 16/12/2023',
      } as ResultadoEntregaOficina;
      expect(component.obtenerFechaNota()).toBe('15/12/2023');
    });
  });

  describe('verImagen', () => {
    it('toggle de false → true', () => {
      component.mostrarImanges = false;
      component.verImagen();
      expect(component.mostrarImanges).toBe(true);
    });

    it('toggle de true → false', () => {
      component.mostrarImanges = true;
      component.verImagen();
      expect(component.mostrarImanges).toBe(false);
    });
  });

  describe('Initial State', () => {
    it('valores iniciales correctos', () => {
      expect(component.mostrarImanges).toBe(false);
      expect(component.dataEntrega).toBeNull();
      expect(component.idConsulta).toBeUndefined();
      expect(component.guia).toBe('');
    });
  });
});
