import { TestBed, ComponentFixture, fakeAsync, tick } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { of, throwError, Subject } from 'rxjs';

import { TrackingTimeline } from './TrackingTimeline';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { TrackingService } from '../services/tracking.service';
import { TrackingEtapasService } from '../services/tracking-etapas.service';
import { EstadoTracking } from '../enums/estado-tracking.enum';

class BusMock {
  handlers = new Map<string, (payload: any) => any>();
  handle = jest.fn((channel: string, fn: (payload: any) => any) => {
    this.handlers.set(channel, fn);
  });
  request = jest.fn().mockResolvedValue({ ok: true });
  trigger(channel: string, payload: any) {
    const fn = this.handlers.get(channel);
    return fn ? fn(payload) : undefined;
  }
}

class TrackingServiceMock {
  obtenerTracking = jest.fn();
}

class TrackingEtapasServiceMock {
  construirEtapas = jest.fn();
  obtenerIndiceUltimaEtapaConFecha = jest.fn();
}

describe('TrackingTimeline', () => {
  let fixture: ComponentFixture<TrackingTimeline>;
  let component: TrackingTimeline;
  let bus: BusMock;
  let trackingService: TrackingServiceMock;
  let etapasService: TrackingEtapasServiceMock;

  beforeEach(async () => {
    bus = new BusMock();
    trackingService = new TrackingServiceMock();
    etapasService = new TrackingEtapasServiceMock();

    await TestBed.configureTestingModule({
      imports: [TrackingTimeline],
      providers: [
        { provide: MessageBusService, useValue: bus },
        { provide: TrackingService, useValue: trackingService },
        { provide: TrackingEtapasService, useValue: etapasService },
      ],
    })
      // Evitamos cargar template/estilos externos
      .overrideComponent(TrackingTimeline, { set: { template: '' } })
      .compileComponents();

    fixture = TestBed.createComponent(TrackingTimeline);
    component = fixture.componentInstance;
    fixture.detectChanges(); // ejecuta ngOnInit -> registra handlers
  });

  it('debe crearse', () => {
    expect(component).toBeTruthy();
  });

  it('alScroll: muestra desvanecidos según scroll', () => {
    const el = document.createElement('div');

    // Forzamos métricas de scroll
    Object.defineProperty(el, 'scrollWidth', { value: 1000, configurable: true });
    Object.defineProperty(el, 'clientWidth', { value: 300, configurable: true });

    // Al inicio (scrollLeft = 0): izquierda false, derecha true
    (el as any).scrollLeft = 0;
    component.alScroll(el);
    expect(component.mostrarDesvanecerIzquierda).toBe(false);
    expect(component.mostrarDesvanecerDerecha).toBe(true);

    // En medio (scrollLeft > 0 y no al final)
    (el as any).scrollLeft = 200;
    component.alScroll(el);
    expect(component.mostrarDesvanecerIzquierda).toBe(true);
    expect(component.mostrarDesvanecerDerecha).toBe(true);

    // Al final (scrollLeft + clientWidth >= scrollWidth)
    (el as any).scrollLeft = 1000 - 300;
    component.alScroll(el);
    expect(component.mostrarDesvanecerIzquierda).toBe(true);
    expect(component.mostrarDesvanecerDerecha).toBe(false);
  });

  it('ngAfterViewInit: llama a alScroll con el contenedor', () => {
    const el = document.createElement('div');
    component.contenedorRef = new ElementRef(el);
    const spy = jest.spyOn(component, 'alScroll');
    component.ngAfterViewInit();
    expect(spy).toHaveBeenCalledWith(el);
  });

  it('calcularAnchoProgreso: maneja casos límite y cálculo general', () => {
    // totalEtapas <= 1
    component.etapas = [];
    expect(component.calcularAnchoProgreso(1)).toBe('0%');

    // Con varias etapas
    component.etapas = [{}, {}, {}, {}, {}] as any; // length = 5
    // paso 1: (100/(5-1) + 3) * 1 = (25 + 3) = 28%
    expect(component.calcularAnchoProgreso(1)).toBe('28%');
    // último paso (4): (100/(4)) * 4 = 25 * 4 = 100%
    expect(component.calcularAnchoProgreso(4)).toBe('100%');
  });

  it('verHistorial: hace request al bus con la guía', async () => {
    (component as any).guiaRecibida = 'G-123';
    await component.verHistorial();
    expect(bus.request).toHaveBeenCalledWith(
      'MF_OrquestadorPrincipal:accionadorMF',
      {
        accion: 'MF_HistorialDetallado:BuscarHistorial',
        data: { guia: 'G-123' },
      }
    );
  });

  it('ActivarContador: envía datos correctos al bus', async () => {
    (component as any).guiaRecibida = 'G-456';
    (component as any).resultadoRespuesta = {
      primerIntento: '2025-01-01T12:00:00Z',
      entregado: 'true',
    } as any;

    await component.ActivarContador();
    expect(bus.request).toHaveBeenCalledWith(
      'MF_EvidenciasNovedades:activarContador',
      {
        data: {
          guia: 'G-456',
          accionInicioFecha: '2025-01-01T12:00:00Z',
          entregado: 'true',
        },
      }
    );
  });

  it('flujo éxito (no EnCurso): construye etapas, activa contador y dispara EntregaFallida', fakeAsync(async () => {
    // Mock del tracking OK con estado FINALIZADO (no EnCurso)
    trackingService.obtenerTracking.mockReturnValue(
      of({
        operacionExitosa: true,
        resultado: {
          estado: EstadoTracking.Entregado,
          primerIntento: '2025-02-01T12:00:00Z',
          entregado: 'true',
        },
      })
    );

    // Etapas con fechas para disparar la lógica
    const etapas = [{ fecha: '2025-02-01' }, { fecha: '2025-02-02' }] as any;
    etapasService.construirEtapas.mockReturnValue(etapas);
    etapasService.obtenerIndiceUltimaEtapaConFecha.mockReturnValue(1);

    // Espiamos ActivarContador, pero dejamos que ejecute su lógica real
    const activarSpy = jest.spyOn(component, 'ActivarContador');

    // Disparamos el evento que escucha ngOnInit
    bus.trigger('MF_TrackingGrafico:guiaConsultar', { guia: 'G-789' });

    // Flushear microtareas de los awaits dentro del subscribe
    tick();

    expect((component as any).guiaRecibida).toBe('G-789');
    expect(component.resultadoRespuesta?.estado).toBe(EstadoTracking.EntregaOficina);
    expect(component.etapas).toEqual(etapas);
    expect(component.ultimaEtapaConFechaIndex).toBe(1);
    expect(activarSpy).toHaveBeenCalled();

    // Se envía petición a EntregaFallida
    expect(bus.request).toHaveBeenCalledWith(
      'EntregaFallida:mostrarEntregaFallida',
      {
        data: {
          guia: 'G-789',
          estado: EstadoTracking.EntregaOficina,
          fechaIntento: '2025-02-02',
        },
      }
    );

    // También registró el handler para emitir estado y responde el estado actual
    const resp = await bus.trigger('TrackingTimeLine:EmitirEstadoGuia', null);
    expect(resp).toBe(EstadoTracking.EntregaOficina);
  }));

  it('flujo EnCurso: NO activa contador ni dispara EntregaFallida, pero registra emisor de estado', fakeAsync(async () => {
    trackingService.obtenerTracking.mockReturnValue(
      of({
        operacionExitosa: true,
        resultado: {
          estado: EstadoTracking.EnCurso,
          primerIntento: '2025-03-01T12:00:00Z',
          entregado: 'false',
        },
      })
    );

    const etapas = [{}, {}] as any; // puede tener fechas o no, no importa porque EnCurso salta el if
    etapasService.construirEtapas.mockReturnValue(etapas);
    etapasService.obtenerIndiceUltimaEtapaConFecha.mockReturnValue(0);

    const activarSpy = jest.spyOn(component, 'ActivarContador');

    bus.request.mockClear();
    bus.trigger('MF_TrackingGrafico:guiaConsultar', { guia: 'G-000' });
    tick();

    expect(activarSpy).not.toHaveBeenCalled();
    // No se mandó EntregaFallida
    expect(bus.request).not.toHaveBeenCalledWith(
      'EntregaFallida:mostrarEntregaFallida',
      expect.anything()
    );

    const resp = await bus.trigger('TrackingTimeLine:EmitirEstadoGuia', null);
    expect(resp).toBe(EstadoTracking.EnCurso);
  }));

  it('flujo sin éxito o sin resultado: no toca etapas ni dispara nada', fakeAsync(() => {
    trackingService.obtenerTracking.mockReturnValue(
      of({ operacionExitosa: false, resultado: null })
    );

    etapasService.construirEtapas.mockClear();
    bus.request.mockClear();

    bus.trigger('MF_TrackingGrafico:guiaConsultar', { guia: 'G-xxx' });
    tick();

    expect(etapasService.construirEtapas).not.toHaveBeenCalled();
    expect(bus.request).not.toHaveBeenCalled();
    expect(component.resultadoRespuesta).toBeUndefined();
  }));

  it('flujo error HTTP: captura y loguea el error', fakeAsync(() => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    trackingService.obtenerTracking.mockReturnValue(
      throwError(() => new Error('Falla X'))
    );

    bus.trigger('MF_TrackingGrafico:guiaConsultar', { guia: 'ERR' });
    tick();

    expect(consoleSpy).toHaveBeenCalledWith('Error HTTP:', expect.any(Error));
    consoleSpy.mockRestore();
  }));

  it('registra el handler de recepción de guía en ngOnInit', () => {
    expect(bus.handle).toHaveBeenCalledWith(
      'MF_TrackingGrafico:guiaConsultar',
      expect.any(Function)
    );
  });
});
