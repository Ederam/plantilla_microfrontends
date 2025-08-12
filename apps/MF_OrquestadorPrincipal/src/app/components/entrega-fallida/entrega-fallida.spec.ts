// 📄 entrega-fallida.spec.ts
import { TestBed } from '@angular/core/testing';
import { EntregaFallida } from './entrega-fallida';
import { RouterTestingModule } from '@angular/router/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';

import { EntregaFallidaService } from '../../Services/entrega-fallida.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { TrackingService } from 'apps/MF_TrackingGrafico/src/app/services/tracking.service';

/* ===================== FIX: URL.createObjectURL en JSDOM ===================== */
const installCreateObjectURLPolyfill = () => {
  if (!(URL as any).createObjectURL) {
    Object.defineProperty(URL, 'createObjectURL', {
      writable: true,
      configurable: true,
      value: jest.fn(() => 'blob:mock'),
    });
  }
  if (!(URL as any).revokeObjectURL) {
    Object.defineProperty(URL, 'revokeObjectURL', {
      writable: true,
      configurable: true,
      value: jest.fn(),
    });
  }
};
/* ============================================================================ */

class MessageBusServiceMock {
  handle = jest.fn();
  request = jest.fn().mockResolvedValue({ ok: true });
}

describe('EntregaFallida (standalone component, Jest)', () => {
  let component: EntregaFallida;
  let bus: MessageBusServiceMock;
  let entregaSrv: { getImagen: jest.Mock };
  let trackingSrv: { obtenerMotivoPrimerIntento: jest.Mock };

  const resetWindowWidth = (w: number) => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: w,
    });
  };

  beforeAll(() => {
    installCreateObjectURLPolyfill();
  });

  beforeEach(async () => {
    entregaSrv = {
      getImagen: jest
        .fn()
        .mockReturnValue(of(new Blob(['x'], { type: 'image/png' }))),
    };

    trackingSrv = {
      obtenerMotivoPrimerIntento: jest.fn().mockReturnValue(
        of({
          operacionExitosa: true,
          resultado: {
            idMotivoGuia: 99,
            motivoIntento: 'Ausente',
            ciudadDestino: 'Bogotá',
            fechaIntento: '2025-08-10T18:30:00.000Z',
          },
        })
      ),
    };

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, EntregaFallida],
      providers: [
        { provide: EntregaFallidaService, useValue: entregaSrv },
        { provide: MessageBusService, useClass: MessageBusServiceMock },
        { provide: TrackingService, useValue: trackingSrv },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    const fixture = TestBed.createComponent(EntregaFallida);
    component = fixture.componentInstance;

    bus = TestBed.inject(MessageBusService) as unknown as MessageBusServiceMock;

    // Silenciar logs
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});

    // Controlar formato de fecha/hora
    jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('11/08/2025');
    jest.spyOn(Date.prototype, 'toLocaleTimeString').mockReturnValue('10:15 a. m.');

    resetWindowWidth(1024);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('debe crearse', () => {
    expect(component).toBeTruthy();
  });

  it('debe registrar el handler del bus en ngOnInit', () => {
    component.ngOnInit();
    expect(bus.handle).toHaveBeenCalledWith(
      'EntregaFallida:mostrarEntregaFallida',
      expect.any(Function)
    );
  });

  it('al recibir el payload, setea detalle, pide imagen y actualiza con tracking', async () => {
    component.ngOnInit();

    // callback registrado en el bus
    const cb = (bus.handle as jest.Mock).mock.calls[0][1] as (
      payload: any
    ) => Promise<void> | void;

    const payload = {
      data: {
        guia: '700012166938',
        fechaIntento: '2025-08-11T15:15:00.000Z',
        motivo: 'No quiso recibir',
        destino: 'Bogotá',
        origen: 'Medellín',
        fechaCreacion: '2025-08-10',
        fechaEstimada: '2025-08-12',
      },
    };

    await cb(payload);

    expect(entregaSrv.getImagen).toHaveBeenCalledWith('700012166938');
    expect((URL.createObjectURL as unknown as jest.Mock)).toHaveBeenCalled();
    expect(component.imagenBlobUrl).toBe('blob:mock');

    expect(trackingSrv.obtenerMotivoPrimerIntento).toHaveBeenCalledWith(
      '700012166938'
    );

    expect(bus.handle).toHaveBeenCalledWith(
      'MF_EntregaFallida:obtenerMotivoPrimerIntento',
      expect.any(Function)
    );

    expect(component.detalle).toEqual({
      guia: '700012166938',
      motivo: 'Ausente',
      destino: 'Bogotá',
      origen: 'Medellín',
      fechaCreacion: '2025-08-10',
      fechaEstimada: '2025-08-12',
      fechaIntento: '11/08/2025',
      hora: '10:15 a. m.',
      evidenciaUrl: '',
    });
  });

  it('formatearFechaHora: devuelve fecha/hora usando toLocale*', () => {
    const res = (component as any).formatearFechaHora('2025-08-11T15:15:00.000Z');
    expect(res).toEqual({ fecha: '11/08/2025', hora: '10:15 a. m.' });
  });

  it('extraerNombreArchivo: retorna el último segmento del path', () => {
    const nombre = (component as any).extraerNombreArchivo('https://a/b/c/imagen.png');
    expect(nombre).toBe('imagen.png');
  });

  it('AbrirPopUp: alterna mostrarImagenes', () => {
    expect(component.mostrarImagenes).toBe(false);
    component.AbrirPopUp();
    expect(component.mostrarImagenes).toBe(true);
    component.AbrirPopUp();
    expect(component.mostrarImagenes).toBe(false);
  });

  it('checkScreenSize: en móvil (<768) activa flags y hace request al bus', async () => {
    resetWindowWidth(500);
    await (component as any).checkScreenSize(); // llama activarContadorResponsive

    expect(component.isMobile).toBe(true);
    expect(component.mostrarTrackingMobile).toBe(true);
    expect(component.mostrarTrackingDesktop).toBe(false);

    expect(bus.request).toHaveBeenCalledWith(
      'MF_EvidenciasNovedades:ActivarContadorResponsive',
      expect.objectContaining({
        data: expect.objectContaining({
          guia: expect.any(String),
          accionInicioFecha: 'accionInicioFecha',
          entregado: 'false',
        }),
      })
    );
  });

  it('checkScreenSize: en desktop (>=768) desactiva móvil', async () => {
    resetWindowWidth(1200);
    await (component as any).checkScreenSize();

    expect(component.isMobile).toBe(false);
    expect(component.mostrarTrackingMobile).toBe(false);
    expect(component.mostrarTrackingDesktop).toBe(true);
  });

  it('updateFlags: actualiza isMobile según ancho', () => {
    resetWindowWidth(768);
    component.updateFlags();
    expect(component.isMobile).toBe(true);

    resetWindowWidth(769);
    component.updateFlags();
    expect(component.isMobile).toBe(false);
  });

  it('@HostListener onResize: ejecuta checkScreenSize y updateFlags', () => {
    const spyCheck = jest.spyOn(component as any, 'checkScreenSize');
    const spyUpdate = jest.spyOn(component, 'updateFlags');

    component.onResize();

    expect(spyCheck).toHaveBeenCalled();
    expect(spyUpdate).toHaveBeenCalled();
  });

  it('activarContadorResponsive: envía la guía actual al bus', async () => {
    (component as any).guiaRecibida = 'G-123';
    await component.activarContadorResponsive();

    expect(bus.request).toHaveBeenCalledWith(
      'MF_EvidenciasNovedades:ActivarContadorResponsive',
      {
        data: {
          guia: 'G-123',
          accionInicioFecha: 'accionInicioFecha',
          entregado: 'false',
        },
      }
    );
  });
});
