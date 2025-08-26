import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ChangeDetectorRef, ElementRef, QueryList } from '@angular/core';
import { of, throwError } from 'rxjs';
import { HttpStatusCode } from '@angular/common/http';

import { ListaGuiasComponent } from './lista-guias.component';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ConsultarGuiasService } from '../services/consultar-guias-service';
import { consultarNovedadRutaService } from '../services/consultar-novedades-ruta';
import { RespuestaDto } from '../modelos/modelosResultadoConsulta';
import { Resultado } from 'shared/src/lib/interfaces/resultado.interface';
import { envoltorio } from '../Interfaces/envoltorio';
import { novedadesRuta } from '../Interfaces/novedades-ruta';
import { environment } from '../../environments/environment';

// Mocks de tipos
type TrackingData = {
  estadoActual?: { nombre?: string };
  estado?: string;
};
type TrackingResult = { ok: boolean; data?: TrackingData; mensaje?: string };

describe('ListaGuiasComponent', () => {
  let component: ListaGuiasComponent;
  let fixture: ComponentFixture<ListaGuiasComponent>;
  let mockMessageBusService: jest.Mocked<MessageBusService>;
  let mockConsultarGuiasService: jest.Mocked<ConsultarGuiasService>;
  let mockConsultarNovedadRutaService: jest.Mocked<consultarNovedadRutaService>;
  let mockRouter: jest.Mocked<Router>;
  let mockChangeDetectorRef: jest.Mocked<ChangeDetectorRef>;

  const mockGuidData: Resultado = {
    GUID: 'test-guid-123'
  };

  const mockGuiasResponse = {
    resultado: {
      guias: [
        {
          numeroGuia: '123456789',
          estadoGuia: 'Entregado',
          preenvio: false,
          fechaPreenvio: '2024-01-15T10:00:00',
          fechaCreacion: '2024-01-10T08:00:00',
          fechaEstimadaEntrega: '2024-01-12T15:00:00',
          descripcionCiudadOrigen: 'bogotá',
          departamentoOrigen: 'cundinamarca',
          descripcionCiudadDestino: 'medellín',
          departamentoDestino: 'antioquia',
          direccionRemitenteEnm: 'Calle 123 #45-67',
          emailRemitenteEnm: 'remitente@test.com',
          direccionDestinatarioEnm: 'Carrera 12 #34-56',
          emailDestinatarioEnm: 'destinatario@test.com'
        },
        {
          numeroGuia: '987654321',
          estadoGuia: 'Viajando',
          preenvio: true,
          fechaPreenvio: '2024-01-16T09:00:00',
          fechaCreacion: '2024-01-11T09:00:00',
          fechaEstimadaEntrega: '2024-01-13T16:00:00',
          descripcionCiudadOrigen: 'cali',
          departamentoOrigen: 'valle del cauca',
          descripcionCiudadDestino: 'barranquilla',
          departamentoDestino: 'atlántico',
          direccionRemitenteEnm: 'Avenida 456 #78-90',
          emailRemitenteEnm: 'remitente2@test.com',
          direccionDestinatarioEnm: 'Calle 67 #89-12',
          emailDestinatarioEnm: 'destinatario2@test.com'
        }
      ]
    }
  };

  const mockNovedadesResponse: envoltorio<novedadesRuta[]> = {
    statusCode: HttpStatusCode.Ok,
    resultado: [{
      tieneNovedadRuta: true,
      descripcionNovedad: 'Retraso por condiciones climáticas'
    }]
  };

  beforeEach(async () => {
    // Mocks
    mockMessageBusService = {
      request: jest.fn()
    } as any;

    mockConsultarGuiasService = {
      getGuias: jest.fn()
    } as any;

    mockConsultarNovedadRutaService = {
      getNovedadesRuta: jest.fn()
    } as any;

    mockRouter = {
      navigate: jest.fn()
    } as any;

    mockChangeDetectorRef = {
      detectChanges: jest.fn()
    } as any;

    // Mock environment
    const mockEnvironment = {
      estados: {
        estadoViajando: 'Viajando',
        estadoNovedad: 'Con novedad'
      }
    };

    await TestBed.configureTestingModule({
      imports: [ListaGuiasComponent],
      providers: [
        { provide: MessageBusService, useValue: mockMessageBusService },
        { provide: ConsultarGuiasService, useValue: mockConsultarGuiasService },
        { provide: consultarNovedadRutaService, useValue: mockConsultarNovedadRutaService },
        { provide: Router, useValue: mockRouter },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ListaGuiasComponent);
    component = fixture.componentInstance;

    // Mock DOM methods
    Object.defineProperty(document, 'getElementById', {
      value: jest.fn().mockReturnValue({
        getBoundingClientRect: () => ({ top: 100 }),
        scrollTo: jest.fn()
      }),
      writable: true
    });

    Object.defineProperty(window, 'scrollTo', {
      value: jest.fn(),
      writable: true
    });
  });

  describe('Inicialización del componente', () => {
    it('debería crear el componente', () => {
      expect(component).toBeTruthy();
    });

    it('debería inicializar propiedades por defecto', () => {
      expect(component.guias).toEqual([]);
      expect(component.seleccionada).toBe('');
      expect(component.guidData).toBeUndefined();
      expect(component.cantGuias).toBe(0);
      expect(component.guiasConNovedad).toBeInstanceOf(Map);
    });
  });

  describe('ngOnInit', () => {
    beforeEach(() => {
      mockMessageBusService.request.mockResolvedValue(mockGuidData);
      mockConsultarGuiasService.getGuias.mockReturnValue(of(mockGuiasResponse));
      mockConsultarNovedadRutaService.getNovedadesRuta.mockResolvedValue(mockNovedadesResponse);
    });

    it('debería cargar datos de guías exitosamente', async () => {
      jest.spyOn(component, 'seleccionarGuia').mockImplementation();
      jest.spyOn(component, 'actualizarEstadoDesdeTracking').mockResolvedValue();

      await component.ngOnInit();

      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_ResultadoConsulta:ready', []);
      expect(mockConsultarGuiasService.getGuias).toHaveBeenCalledWith('test-guid-123');
      expect(component.cantGuias).toBe(2);
      expect(component.guias).toHaveLength(2);
      expect(component.seleccionada).toBe('123456789');
    });

    it('debería manejar preenvíos correctamente', async () => {
      jest.spyOn(component, 'seleccionarGuia').mockImplementation();
      jest.spyOn(component, 'actualizarEstadoDesdeTracking').mockResolvedValue();

      await component.ngOnInit();

      const guiaPreenvio = component.guias.find(g => g.numero === '987654321');
      expect(guiaPreenvio?.estado).toBe('Por iniciar');
      expect(guiaPreenvio?.preenvio).toBe(true);
    });

    it('debería navegar al inicio si no hay guías', async () => {
      mockConsultarGuiasService.getGuias.mockReturnValue(of({ resultado: { guias: [] } }));

      await component.ngOnInit();

      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_Orquestador:irInicio', {});
    });

    it('debería manejar errores del servicio', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      mockConsultarGuiasService.getGuias.mockReturnValue(throwError(() => new Error('Service error')));

      await component.ngOnInit();

      expect(consoleSpy).toHaveBeenCalledWith('Error cargando guías:', expect.any(Error));
    });
  });

  describe('tieneNovedadesEnRuta', () => {
    beforeEach(() => {
      jest.spyOn(component, 'enviarDatosMapa').mockResolvedValue();
    });

    it('debería retornar estado original si no está viajando', async () => {
      const resultado = await component.tieneNovedadesEnRuta('123456', 'Entregado');
      expect(resultado).toBe('Entregado');
    });

    it('debería consultar novedades cuando está viajando', async () => {
      environment.estados = { estadoViajando: 'Viajando', estadoNovedad: 'Con novedad' };
      mockConsultarNovedadRutaService.getNovedadesRuta.mockResolvedValue(mockNovedadesResponse);

      const resultado = await component.tieneNovedadesEnRuta('123456', 'Viajando');

      expect(mockConsultarNovedadRutaService.getNovedadesRuta).toHaveBeenCalledWith('123456');
      expect(resultado).toBe('Con novedad');
      expect(component.guiasConNovedad.get('123456')).toBe('Retraso por condiciones climáticas');
    });

    it('debería retornar estado original si no hay novedades', async () => {
      environment.estados = { estadoViajando: 'Viajando', estadoNovedad: 'Con novedad' };
      const responseWithoutNovelty = {
        statusCode: HttpStatusCode.Ok,
        resultado: [{ tieneNovedadRuta: false, descripcionNovedad: '' }]
      };
      mockConsultarNovedadRutaService.getNovedadesRuta.mockResolvedValue(responseWithoutNovelty);

      const resultado = await component.tieneNovedadesEnRuta('123456', 'Viajando');

      expect(resultado).toBe('Viajando');
    });

    it('debería manejar errores y retornar estado original', async () => {
      environment.estados = { estadoViajando: 'Viajando', estadoNovedad: 'Con novedad' };
      mockConsultarNovedadRutaService.getNovedadesRuta.mockRejectedValue(new Error('API Error'));

      const resultado = await component.tieneNovedadesEnRuta('123456', 'Viajando');

      expect(resultado).toBe('Viajando');
    });
  });

  describe('emitirGuiaTracking', () => {
    it('debería enviar requests al bus de mensajes', async () => {
      mockMessageBusService.request.mockResolvedValue({} as RespuestaDto);

      await component.emitirGuiaTracking('123456', 'Entregado', false, '2024-01-12', '2024-01-10');

      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_TrackingGrafico:guiaConsultar', {
        guia: '123456',
        esPreenvio: false,
        fechaPreenvio: '2024-01-10'
      });

      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_OrquestadorPrincipal:guardarGuiaGlobal', {
        guia: '123456',
        estado: 'Entregado',
        esPreenvio: false,
        fechaEstimadaEntrega: '2024-01-12',
        cantidadGuias: 0
      });
    });
  });

  describe('verificarNovedadesEnRutaObtenidas', () => {
    it('debería enviar datos al mapa si hay novedad', () => {
      jest.spyOn(component, 'enviarDatosMapa');
      component.guiasConNovedad.set('123456', 'Novedad de prueba');

      component.verificarNovedadesEnRutaObtenidas('123456');

      expect(component.enviarDatosMapa).toHaveBeenCalledWith({
        tieneNovedadRuta: true,
        descripcionNovedad: 'Novedad de prueba'
      });
    });

    it('no debería enviar datos si no hay novedad', () => {
      jest.spyOn(component, 'enviarDatosMapa');

      component.verificarNovedadesEnRutaObtenidas('123456');

      expect(component.enviarDatosMapa).not.toHaveBeenCalled();
    });
  });

  describe('enviarDatosMapa', () => {
    it('debería enviar novedad al mapa', async () => {
      mockMessageBusService.request.mockResolvedValue({ ok: true });

      await component.enviarDatosMapa({ tieneNovedadRuta: true, descripcionNovedad: 'Test' });

      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_Mapa:RecibirNovedad', {
        mensaje: 'Test'
      });
    });

    it('debería manejar errores silenciosamente', async () => {
      mockMessageBusService.request.mockRejectedValue(new Error('Map error'));

      await expect(component.enviarDatosMapa({ tieneNovedadRuta: true, descripcionNovedad: 'Test' }))
        .resolves.toBeUndefined();
    });
  });

  describe('verPantallaNueva', () => {
    it('debería enviar acción correcta para pantalla 1', async () => {
      await component.verPantallaNueva(1, '123456');

      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_OrquestadorPrincipal:accionadorMF', {
        accion: 'Entrega-Fallida',
        data: { guia: '123456' }
      });
    });

    it('debería enviar acción correcta para pantalla 2', async () => {
      await component.verPantallaNueva(2, '123456');

      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_OrquestadorPrincipal:accionadorMF', {
        accion: 'Reclamo-Oficina:validEstGuia',
        data: { guia: '123456' }
      });
    });

    it('debería enviar acción correcta para pantalla 3', async () => {
      await component.verPantallaNueva(3, '123456');

      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_OrquestadorPrincipal:accionadorMF', {
        accion: 'Devuelto-Remitente:obtenerGuia',
        data: { guia: '123456' }
      });
    });
  });

  describe('cerrarModal', () => {
    it('debería enviar request para cerrar modal', async () => {
      await component.cerrarModal();

      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_OrquestadorPrincipal:accionadorMF', {
        accion: '',
        data: []
      });
    });
  });

  describe('seleccionarGuia', () => {
    beforeEach(() => {
      component.guias = [
        { numero: '123456', estado: 'Entregado' },
        { numero: '789012', estado: 'Viajando' }
      ];
      jest.spyOn(component, 'verPantallaNueva').mockResolvedValue();
      jest.spyOn(component, 'cerrarModal').mockResolvedValue();
      jest.spyOn(component, 'verificarNovedadesEnRutaObtenidas').mockImplementation();
      jest.spyOn(component, 'emitirGuiaTracking').mockResolvedValue();
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('debería seleccionar guía y reorganizar lista', () => {
      component.seleccionarGuia('789012', 'Viajando', false, '2024-01-12', '2024-01-10');

      expect(component.seleccionada).toBe('789012');
      expect(component.guias[0].numero).toBe('789012');
    });

    it('debería abrir pantalla de entrega fallida para intentos de entrega', () => {
      component.seleccionarGuia('123456', '1º intento entrega', false, '2024-01-12', '2024-01-10');

      expect(component.verPantallaNueva).toHaveBeenCalledWith(1, '123456');
    });

    it('debería abrir pantalla de reclamo para reclamar en oficina', () => {
      component.seleccionarGuia('123456', 'reclamar en oficina', false, '2024-01-12', '2024-01-10');

      expect(component.verPantallaNueva).toHaveBeenCalledWith(2, '123456');
    });

    it('debería abrir pantalla de devuelto al remitente', () => {
      component.seleccionarGuia('123456', 'devuelto al remitente', false, '2024-01-12', '2024-01-10');

      expect(component.verPantallaNueva).toHaveBeenCalledWith(3, '123456');
    });

    it('debería hacer scroll al elemento después del timeout', () => {
      const mockScrollConCompensacion = jest.spyOn(component, 'scrollConCompensacion').mockImplementation();

      component.seleccionarGuia('123456', 'Entregado', false, '2024-01-12', '2024-01-10');

      jest.advanceTimersByTime(100);

      expect(mockChangeDetectorRef.detectChanges).toHaveBeenCalled();
      expect(mockScrollConCompensacion).toHaveBeenCalledWith(expect.any(Object), -80);
    });
  });

  describe('actualizarEstadoDesdeTracking', () => {
    beforeEach(() => {
      component.guias = [
        { numero: '123456', estado: 'Viajando', estadoClass: 'old-class' }
      ];
    });

    it('debería actualizar estado desde tracking exitosamente', async () => {
      const trackingResponse: TrackingResult = {
        ok: true,
        data: { estadoActual: { nombre: 'Entregado' } }
      };
      mockMessageBusService.request.mockResolvedValue(trackingResponse);
      jest.spyOn(component, 'mapearEstadoAGuardilla').mockReturnValue('bg-green-500');

      await component.actualizarEstadoDesdeTracking('123456');

      expect(mockMessageBusService.request).toHaveBeenCalledWith('MF_TrackingGrafico:getEstadoGuia', {
        numeroGuia: '123456'
      });
      expect(component.guias[0].estado).toBe('Entregado');
      expect(component.guias[0].estadoClass).toBe('bg-green-500');
      expect(mockChangeDetectorRef.detectChanges).toHaveBeenCalled();
    });

    it('debería manejar respuesta de tracking no exitosa', async () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      const trackingResponse: TrackingResult = {
        ok: false,
        mensaje: 'Tracking no disponible'
      };
      mockMessageBusService.request.mockResolvedValue(trackingResponse);

      await component.actualizarEstadoDesdeTracking('123456');

      expect(consoleSpy).toHaveBeenCalledWith('[ListaGuias] Tracking no disponible:', 'Tracking no disponible');
    });

    it('debería manejar errores de tracking', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      mockMessageBusService.request.mockRejectedValue(new Error('Tracking error'));

      await component.actualizarEstadoDesdeTracking('123456');

      expect(consoleSpy).toHaveBeenCalledWith('[ListaGuias] Error consultando tracking:', expect.any(Error));
    });
  });

  describe('Métodos utilitarios', () => {
    describe('capitalizarPrimeraLetra', () => {
      it('debería capitalizar primera letra', () => {
        expect(component.capitalizarPrimeraLetra('bogotá')).toBe('Bogotá');
        expect(component.capitalizarPrimeraLetra('MEDELLÍN')).toBe('Medellín');
        expect(component.capitalizarPrimeraLetra('')).toBe('');
      });
    });

    describe('formatoFecha', () => {
      it('debería formatear fecha correctamente', () => {
        const resultado = component.formatoFecha('2024-01-15T10:30:00');
        expect(resultado).toBe('15/01/2024');
      });

      it('debería retornar cadena vacía para fecha inválida', () => {
        expect(component.formatoFecha('')).toBe('');
      });
    });

    describe('extraerDepartamento', () => {
      it('debería extraer departamento de cadena con backslash', () => {
        expect(component.extraerDepartamento('Bogotá\\Cundinamarca')).toBe('Cundinamarca');
      });

      it('debería retornar cadena vacía si no hay departamento', () => {
        expect(component.extraerDepartamento('Bogotá')).toBe('');
        expect(component.extraerDepartamento('')).toBe('');
      });
    });

    describe('mapearEstadoAGuardilla', () => {
      it('debería mapear estados a clases CSS correctas', () => {
        expect(component.mapearEstadoAGuardilla('Entregado')).toBe('bg-verdeInicial text-verde');
        expect(component.mapearEstadoAGuardilla('Devuelto al remitente')).toBe('bg-rojoInicial text-rojo');
        expect(component.mapearEstadoAGuardilla('1º intento entrega')).toBe('bg-ambarInicial text-ambar');
        expect(component.mapearEstadoAGuardilla('Viajando')).toBe('bg-azulInicial text-azulInformativo');
        expect(component.mapearEstadoAGuardilla('Estado desconocido')).toBe('bg-gray-200 text-gray-700');
      });

      it('debería manejar estados vacíos o null', () => {
        expect(component.mapearEstadoAGuardilla('')).toBe('bg-gray-200 text-gray-700');
        expect(component.mapearEstadoAGuardilla(null as any)).toBe('bg-gray-200 text-gray-700');
      });
    });
  });

  describe('Métodos de scroll', () => {
    let mockElement: HTMLElement;

    beforeEach(() => {
      mockElement = {
        getBoundingClientRect: jest.fn().mockReturnValue({ top: 100 }),
        scrollTo: jest.fn(),
        scrollTop: 0,
        scrollHeight: 1000,
        clientHeight: 500
      } as any;

      Object.defineProperty(window, 'getComputedStyle', {
        value: jest.fn().mockReturnValue({ overflowY: 'auto' }),
        writable: true
      });
    });

    describe('scrollConCompensacion', () => {
      it('debería hacer scroll con compensación', () => {
        jest.spyOn(component, 'ScrollablePadre').mockReturnValue(document);
        Object.defineProperty(window, 'pageYOffset', { value: 0, writable: true });

        component.scrollConCompensacion(mockElement, -80);

        expect(window.scrollTo).toHaveBeenCalledWith({
          top: 20, // 100 (getBoundingClientRect) + 0 (pageYOffset) - 80 (compensación)
          behavior: 'smooth'
        });
      });

      it('debería hacer scroll en contenedor específico', () => {
        const mockContainer = {
          getBoundingClientRect: jest.fn().mockReturnValue({ top: 50 }),
          scrollTo: jest.fn(),
          scrollTop: 0
        } as any;
        jest.spyOn(component, 'ScrollablePadre').mockReturnValue(mockContainer);

        component.scrollConCompensacion(mockElement, -30);

        expect(mockContainer.scrollTo).toHaveBeenCalledWith({
          top: 20, // 100 - 50 + 0 - 30
          behavior: 'smooth'
        });
      });
    });

    describe('ScrollablePadre', () => {
      it('debería encontrar elemento scrollable padre', () => {
        const scrollableParent = {
          scrollHeight: 1000,
          clientHeight: 500,
          parentNode: null
        } as any;
        
        mockElement.parentNode = scrollableParent;
        Object.defineProperty(window, 'getComputedStyle', {
          value: jest.fn().mockReturnValue({ overflowY: 'scroll' }),
          writable: true
        });

        const resultado = component.ScrollablePadre(mockElement);

        expect(resultado).toBe(scrollableParent);
      });

      it('debería retornar document si no encuentra contenedor scrollable', () => {
        mockElement.parentNode = null;

        const resultado = component.ScrollablePadre(mockElement);

        expect(resultado).toBe(document);
      });
    });
  });
});