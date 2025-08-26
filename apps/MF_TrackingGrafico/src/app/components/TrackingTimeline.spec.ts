import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { of, throwError } from 'rxjs';

import { TrackingTimeline } from './TrackingTimeline';
import { TrackingService } from '../services/tracking.service';
import { TrackingEtapasService } from '../services/tracking-etapas.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { EtapaEstado } from '../enums/etapa.enum';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';
import { RespuestaDto } from '../modelos/modelosTracking';

describe('TrackingTimeline', () => {
  let component: TrackingTimeline;
  let fixture: ComponentFixture<TrackingTimeline>;
  let mockTrackingService: jest.Mocked<TrackingService>;
  let mockEtapasService: jest.Mocked<TrackingEtapasService>;
  let mockMessageBusService: jest.Mocked<MessageBusService>;

  const mockTrackingResultado: TrackingResultado = {
    estado: EstadoTracking.EnTransito,
    porIniciar: '2024-01-10T08:00:00',
    enTransito: '2024-01-11T10:00:00',
    bodegaDestino: '2024-01-12T14:00:00',
    primerIntento: '2024-01-13T16:00:00',
    entregado: 'false'
  };

  const mockEtapas: Etapa[] = [
    {
      titulo: 'Por iniciar',
      descripcion: 'Envío registrado',
      fecha: '2024-01-10T08:00:00',
      estado: EtapaEstado.PorIniciar,
      completado: true
    },
    {
      titulo: 'En tránsito',
      descripcion: 'Envío en camino',
      fecha: '2024-01-11T10:00:00',
      estado: EtapaEstado.EnTransito,
      completado: true
    },
    {
      titulo: 'Bodega destino',
      fecha: '2024-01-12T14:00:00',
      estado: EtapaEstado.BodegaDestino,
    },
    {
      titulo: 'Primer intento',
      fecha: '2024-01-13T16:00:00',
      estado: EtapaEstado.PrimerIntento
    }
  ];

  beforeEach(async () => {
    mockTrackingService = {
      obtenerTracking: jest.fn()
    } as any;

    mockEtapasService = {
      construirEtapas: jest.fn(),
      obtenerIndiceUltimaEtapaConFecha: jest.fn()
    } as any;

    mockMessageBusService = {
      handle: jest.fn(),
      request: jest.fn()
    } as any;

    await TestBed.configureTestingModule({
      imports: [TrackingTimeline],
      providers: [
        { provide: TrackingService, useValue: mockTrackingService },
        { provide: TrackingEtapasService, useValue: mockEtapasService },
        { provide: MessageBusService, useValue: mockMessageBusService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TrackingTimeline);
    component = fixture.componentInstance;

    // Mock del ViewChild contenedorRef
    const mockElementRef = {
      nativeElement: {
        scrollLeft: 0,
        scrollWidth: 1000,
        clientWidth: 500,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn()
      }
    };
    component.contenedorRef = mockElementRef as ElementRef;
  });

  describe('Inicialización del componente', () => {
    it('debería crear el componente', () => {
      expect(component).toBeTruthy();
    });

    it('debería inicializar propiedades por defecto', () => {
      expect(component.etapas).toEqual([]);
      expect(component.ultimaEtapaConFechaIndex).toBe(0);
      expect(component.mostrarDesvanecerIzquierda).toBe(false);
      expect(component.mostrarDesvanecerDerecha).toBe(false);
      expect(component.resultadoRespuesta).toBeUndefined();
    });

    it('debería exponer el enum EtapaEstado', () => {
      expect(component.etapaEstadoEnum).toBe(EtapaEstado);
    });
  });

  describe('ngOnInit', () => {
    it('debería registrar el handler del bus de mensajes', () => {
      component.ngOnInit();

      expect(mockMessageBusService.handle).toHaveBeenCalledWith(
        'MF_TrackingGrafico:guiaConsultar',
        expect.any(Function)
      );
    });

    it('debería procesar payload y obtener tracking', async () => {
      jest.spyOn(component, 'obtenerTracking' as any);
      const mockPayload = {
        guia: '123456789',
        esPreenvio: false,
        fechaPreenvio: '2024-01-10T08:00:00'
      };

      component.ngOnInit();
      
      // Ejecutar el handler registrado
      const handlerCall = mockMessageBusService.handle.mock.calls.find(
        call => call[0] === 'MF_TrackingGrafico:guiaConsultar'
      );
      const handler = handlerCall![1];
      await handler(mockPayload);

      expect(component['guiaRecibida']).toBe('123456789');
      expect(component['preenvio']).toBe(false);
      expect(component['fechaPreenvio']).toBe('2024-01-10T08:00:00');
      expect(component['obtenerTracking']).toHaveBeenCalled();
    });
  });

  describe('ngAfterViewInit', () => {
    it('debería configurar el scroll del contenedor', () => {
      jest.spyOn(component, 'alScroll');

      component.ngAfterViewInit();

      expect(component.alScroll).toHaveBeenCalledWith(
        component.contenedorRef.nativeElement
      );
    });
  });

  describe('alScroll', () => {
    let mockContenedor: HTMLElement;

    beforeEach(() => {
      mockContenedor = {
        scrollLeft: 0,
        scrollWidth: 1000,
        clientWidth: 500
      } as HTMLElement;
    });

    it('debería activar desvanecimiento izquierdo cuando hay scroll', () => {
      mockContenedor.scrollLeft = 100;

      component.alScroll(mockContenedor);

      expect(component.mostrarDesvanecerIzquierda).toBe(true);
      expect(component.mostrarDesvanecerDerecha).toBe(true);
    });

    it('no debería mostrar desvanecimiento cuando está al inicio', () => {
      mockContenedor.scrollLeft = 0;

      component.alScroll(mockContenedor);

      expect(component.mostrarDesvanecerIzquierda).toBe(false);
      expect(component.mostrarDesvanecerDerecha).toBe(true);
    });

    it('no debería mostrar desvanecimiento derecho cuando está al final', () => {
      mockContenedor.scrollLeft = 501; // scrollLeft + clientWidth >= scrollWidth
      mockContenedor.scrollWidth = 1000;
      mockContenedor.clientWidth = 500;

      component.alScroll(mockContenedor);

      expect(component.mostrarDesvanecerIzquierda).toBe(true);
      expect(component.mostrarDesvanecerDerecha).toBe(false);
    });
  });

  describe('obtenerTracking', () => {
    beforeEach(() => {
      component['guiaRecibida'] = '123456789';
      mockEtapasService.construirEtapas.mockReturnValue(mockEtapas);
      mockEtapasService.obtenerIndiceUltimaEtapaConFecha.mockReturnValue(3);
      mockMessageBusService.request.mockResolvedValue({} as RespuestaDto);
    });

    it('debería procesar respuesta exitosa sin preenvío', async () => {
      component['preenvio'] = false;
      const mockResponse = {
        operacionExitosa: true,
        resultado: mockTrackingResultado
      };
      mockTrackingService.obtenerTracking.mockReturnValue(of(mockResponse));
      jest.spyOn(component, 'ActivarContador' as any).mockResolvedValue();

      await component['obtenerTracking']();

      expect(mockTrackingService.obtenerTracking).toHaveBeenCalledWith('123456789');
      expect(component.resultadoRespuesta).toBe(mockTrackingResultado);
      expect(component['estadoParaFiltrarCarousel']).toBe(EstadoTracking.EnTransito);
      expect(mockEtapasService.construirEtapas).toHaveBeenCalledWith(
        EstadoTracking.EnTransito,
        mockTrackingResultado,
        false
      );
      expect(component.etapas).toBe(mockEtapas);
      expect(component.ultimaEtapaConFechaIndex).toBe(3);
    });

    it('debería procesar respuesta exitosa con preenvío', async () => {
      component['preenvio'] = true;
      component['fechaPreenvio'] = '2024-01-09T08:00:00';
      const mockResponse = {
        operacionExitosa: true,
        resultado: mockTrackingResultado
      };
      mockTrackingService.obtenerTracking.mockReturnValue(of(mockResponse));
      jest.spyOn(component, 'ActivarContador' as any).mockResolvedValue();

      await component['obtenerTracking']();

      expect(component.resultadoRespuesta?.porIniciar).toBe('2024-01-09T08:00:00');
      expect(component['estadoParaFiltrarCarousel']).toBe('pre-envio');
      expect(mockEtapasService.construirEtapas).toHaveBeenCalledWith(
        EstadoTracking.EnTransito,
        expect.objectContaining({ porIniciar: '2024-01-09T08:00:00' }),
        true
      );
    });

    it('debería enviar requests para entrega fallida cuando no está en curso', async () => {
      const mockResponse = {
        operacionExitosa: true,
        resultado: { ...mockTrackingResultado, estado: EstadoTracking.PrimerIntento }
      };
      mockTrackingService.obtenerTracking.mockReturnValue(of(mockResponse));
      jest.spyOn(component, 'ActivarContador' as any).mockResolvedValue();

      await component['obtenerTracking']();

      expect(mockMessageBusService.request).toHaveBeenCalledWith(
        'EntregaFallida:mostrarEntregaFallida',
        {
          data: {
            guia: '123456789',
            fechaIntento: mockEtapas[3].fecha
          }
        }
      );

      expect(mockMessageBusService.request).toHaveBeenCalledWith(
        'MF_OrquestadorPrincipal:guardarGuiaGlobal',
        {
          fechaIntento: mockEtapas[3].fecha
        }
      );
    });

    it('no debería enviar requests para entrega fallida cuando está en curso', async () => {
      const mockResponse = {
        operacionExitosa: true,
        resultado: { ...mockTrackingResultado, estado: EstadoTracking.EnCurso }
      };
      mockTrackingService.obtenerTracking.mockReturnValue(of(mockResponse));
      jest.spyOn(component, 'ActivarContador' as any).mockResolvedValue();
      mockMessageBusService.request.mockClear();

      await component['obtenerTracking']();

      expect(mockMessageBusService.request).not.toHaveBeenCalledWith(
        'EntregaFallida:mostrarEntregaFallida',
        expect.any(Object)
      );
    });

    it('debería registrar handler para emitir estado de guía', async () => {
      const mockResponse = {
        operacionExitosa: true,
        resultado: mockTrackingResultado
      };
      mockTrackingService.obtenerTracking.mockReturnValue(of(mockResponse));
      jest.spyOn(component, 'ActivarContador' as any).mockResolvedValue();

      await component['obtenerTracking']();

      expect(mockMessageBusService.handle).toHaveBeenCalledWith(
        'TrackingTimeLine:EmitirEstadoGuia',
        expect.any(Function)
      );

      // Verificar que el handler retorna el estado correcto
      const handlerCall = mockMessageBusService.handle.mock.calls.find(
        call => call[0] === 'TrackingTimeLine:EmitirEstadoGuia'
      );
      const handler = handlerCall![1];
      const resultado = await handler({});
      expect(resultado).toBe(EstadoTracking.EnTransito);
    });

    it('debería retornar early si la operación no es exitosa', async () => {
      const mockResponse = {
        operacionExitosa: false,
        resultado: null
      };
      mockTrackingService.obtenerTracking.mockReturnValue(of(mockResponse));

      await component['obtenerTracking']();

      expect(component.resultadoRespuesta).toBeUndefined();
      expect(mockEtapasService.construirEtapas).not.toHaveBeenCalled();
    });

    it('debería manejar errores del servicio', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      mockTrackingService.obtenerTracking.mockReturnValue(
        throwError(() => new Error('Service error'))
      );

      await component['obtenerTracking']();

      expect(consoleSpy).toHaveBeenCalledWith('Error HTTP:', expect.any(Error));
    });

    it('debería manejar errores al enviar entrega fallida', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const mockResponse = {
        operacionExitosa: true,
        resultado: { ...mockTrackingResultado, estado: EstadoTracking.PrimerIntento }
      };
      mockTrackingService.obtenerTracking.mockReturnValue(of(mockResponse));
      mockMessageBusService.request.mockRejectedValueOnce(new Error('Bus error'));
      jest.spyOn(component, 'ActivarContador' as any).mockResolvedValue();

      await component['obtenerTracking']();

      expect(consoleSpy).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('calcularAnchoProgreso', () => {
    beforeEach(() => {
      component.etapas = mockEtapas; // 4 etapas
    });

    it('debería retornar 0% si hay una etapa o menos', () => {
      component.etapas = [mockEtapas[0]];
      expect(component.calcularAnchoProgreso(1)).toBe('0%');

      component.etapas = [];
      expect(component.calcularAnchoProgreso(1)).toBe('0%');
    });

    it('debería calcular correctamente para el paso 1', () => {
      const resultado = component.calcularAnchoProgreso(1);
      // (100 / (4-1) + 6) * 1 = 39.33%
      expect(resultado).toBe('39.333333333333336%');
    });

    it('debería calcular correctamente para el paso 2', () => {
      const resultado = component.calcularAnchoProgreso(2);
      // (100 / (4-1) + 1) * 2 = 67.33%
      expect(resultado).toBe('67.33333333333333%');
    });

    it('debería calcular correctamente para el paso 3', () => {
      const resultado = component.calcularAnchoProgreso(3);
      // (100 / (4-1) - 0.5) * 3 = 98.5%
      expect(resultado).toBe('98.5%');
    });

    it('debería calcular correctamente para el último paso', () => {
      const resultado = component.calcularAnchoProgreso(3); // 4-1 = 3 (último paso)
      expect(resultado).toBe('98.5%');
    });

    it('debería usar cálculo por defecto para otros pasos', () => {
      const resultado = component.calcularAnchoProgreso(0);
      // (100 / (4-1) + 3) * 0 = 0%
      expect(resultado).toBe('0%');
    });
  });

  describe('verHistorial', () => {
    it('debería enviar request para ver historial', async () => {
      component['guiaRecibida'] = '123456789';
      mockMessageBusService.request.mockResolvedValue({} as RespuestaDto);

      await component.verHistorial();

      expect(mockMessageBusService.request).toHaveBeenCalledWith(
        'MF_OrquestadorPrincipal:accionadorMF',
        {
          accion: 'MF_HistorialDetallado:BuscarHistorial',
          data: { guia: '123456789' }
        }
      );
    });
  });

  describe('ActivarContador', () => {
    beforeEach(() => {
      component['guiaRecibida'] = '123456789';
      component['estadoParaFiltrarCarousel'] = 'en-transito';
      component.resultadoRespuesta = mockTrackingResultado;
    });

    it('debería enviar objeto correcto para activar contador', async () => {
      mockMessageBusService.request.mockResolvedValue({} as RespuestaDto);

      await component['ActivarContador']();

      expect(mockMessageBusService.request).toHaveBeenCalledWith(
        'MF_EvidenciasNovedades:activarContador',
        {
          data: {
            guia: '123456789',
            accionInicioFecha: mockTrackingResultado.primerIntento,
            entregado: 'false',
            estado: 'en-transito'
          }
        }
      );
    });

    it('debería manejar valores undefined en la respuesta', async () => {
      component.resultadoRespuesta = {
        estado: EstadoTracking.EnTransito
      } as TrackingResultado;
      mockMessageBusService.request.mockResolvedValue({} as RespuestaDto);

      await component['ActivarContador']();

      expect(mockMessageBusService.request).toHaveBeenCalledWith(
        'MF_EvidenciasNovedades:activarContador',
        {
          data: {
            guia: '123456789',
            accionInicioFecha: undefined,
            entregado: 'false',
            estado: 'en-transito'
          }
        }
      );
    });
  });

  describe('esIntento', () => {
    it('debería retornar true para primer intento', () => {
      const etapa: Etapa = {
        titulo: 'Primer intento',
        descripcion: 'Primer intento de entrega',
        fecha: '2024-01-13T16:00:00',
        estado: EtapaEstado.PrimerIntento,
        completado: false
      };

      expect(component.esIntento(etapa)).toBe(true);
    });

    it('debería retornar true para devuelto al remitente', () => {
      const etapa: Etapa = {
        titulo: 'Devuelto',
        fecha: '2024-01-15T10:00:00',
        estado: EtapaEstado.DevueltoRemitente,
        color: ''
      };

      expect(component.esIntento(etapa)).toBe(true);
    });

    it('debería retornar false para otros estados', () => {
      const etapa: Etapa = {
        titulo: 'En tránsito',
        fecha: '2024-01-11T10:00:00',
        estado: EtapaEstado.Transito,
        color: ''
      };

      expect(component.esIntento(etapa)).toBe(false);
    });
  });

  describe('Integración completa', () => {
    it('debería procesar todo el flujo correctamente', async () => {
      // Setup
      const mockPayload = {
        guia: '123456789',
        esPreenvio: false,
        fechaPreenvio: '2024-01-10T08:00:00'
      };
      
      const mockResponse = {
        operacionExitosa: true,
        resultado: mockTrackingResultado
      };

      mockTrackingService.obtenerTracking.mockReturnValue(of(mockResponse));
      mockEtapasService.construirEtapas.mockReturnValue(mockEtapas);
      mockEtapasService.obtenerIndiceUltimaEtapaConFecha.mockReturnValue(3);
      mockMessageBusService.request.mockResolvedValue({} as RespuestaDto);

      // Ejecutar ngOnInit y procesar payload
      component.ngOnInit();
      const handlerCall = mockMessageBusService.handle.mock.calls.find(
        call => call[0] === 'MF_TrackingGrafico:guiaConsultar'
      );
      const handler = handlerCall![1];
      await handler(mockPayload);

      // Verificaciones
      expect(component['guiaRecibida']).toBe('123456789');
      expect(component.resultadoRespuesta).toBe(mockTrackingResultado);
      expect(component.etapas).toBe(mockEtapas);
      expect(component.ultimaEtapaConFechaIndex).toBe(3);
      expect(mockMessageBusService.request).toHaveBeenCalledWith(
        'MF_EvidenciasNovedades:activarContador',
        expect.any(Object)
      );
    });

    it('debería manejar errores y casos borde en el flujo completo', async () => {
      // Setup con valores límite
      const mockPayload = {
        guia: '', // Guía vacía
        esPreenvio: true, // Caso con preenvío
        fechaPreenvio: '' // Fecha vacía
      };
      
      const mockResponse = {
        operacionExitosa: true,
        resultado: {
          ...mockTrackingResultado,
          estado: EstadoTracking.EnCurso, // Caso específico EnCurso
          primerIntento: undefined, // Valor undefined
          entregado: undefined // Valor undefined
        }
      };

      // Mock de servicios con comportamiento específico
      mockTrackingService.obtenerTracking.mockReturnValue(of(mockResponse));
      mockEtapasService.construirEtapas.mockReturnValue([mockEtapas[0]]); // Una sola etapa
      mockEtapasService.obtenerIndiceUltimaEtapaConFecha.mockReturnValue(0);
      mockMessageBusService.request.mockResolvedValue({} as RespuestaDto);

      // Configurar spy para console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      // Ejecutar flujo
      component.ngOnInit();
      const handlerCall = mockMessageBusService.handle.mock.calls.find(
        call => call[0] === 'MF_TrackingGrafico:guiaConsultar'
      );
      const handler = handlerCall![1];
      await handler(mockPayload);

      // Verificaciones
      expect(component['guiaRecibida']).toBe('');
      expect(component['preenvio']).toBe(true);
      expect(component['fechaPreenvio']).toBe('');
      expect(component.resultadoRespuesta?.estado).toBe(EstadoTracking.EnCurso);
      
      // Verificar que no se enviaron requests de entrega fallida por ser EnCurso
      expect(mockMessageBusService.request).not.toHaveBeenCalledWith(
        'EntregaFallida:mostrarEntregaFallida',
        expect.any(Object)
      );

      // Verificar llamada a ActivarContador con valores por defecto
      expect(mockMessageBusService.request).toHaveBeenCalledWith(
        'MF_EvidenciasNovedades:activarContador',
        {
          data: {
            guia: '',
            accionInicioFecha: undefined,
            entregado: 'false',
            estado: 'pre-envio'
          }
        }
      );

      // Verificar cálculo de ancho progreso con una sola etapa
      expect(component.calcularAnchoProgreso(1)).toBe('0%');

      // Limpiar spy
      consoleSpy.mockRestore();
    });
  });
});