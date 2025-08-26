import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComunicacionRecibe } from './comunicacionRecibe';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

jest.useFakeTimers();
jest.spyOn(global, 'setInterval');

jest.mock('../environments/environment.development', () => ({
  environment: { filtros: { estados: 'entregado,cancelado' } },
}));

class MockBus {
  handlers = new Map<string, (p: unknown) => unknown>();
  request = jest.fn().mockResolvedValue({ ok: true });
  handle = jest.fn((canal: string, cb: (p: unknown) => unknown) => {
    this.handlers.set(canal, cb);
  });
  emit(canal: string, payload: unknown) {
    const cb = this.handlers.get(canal);
    return cb ? cb(payload) : undefined;
  }
}

describe('ComunicacionRecibe', () => {
  let fixture: ComponentFixture<ComunicacionRecibe>;
  let component: ComunicacionRecibe;
  let bus: MockBus;

  beforeEach(async () => {
    bus = new MockBus();

    await TestBed.configureTestingModule({
      imports: [ComunicacionRecibe],
      providers: [{ provide: MessageBusService, useValue: bus }],
    }).compileComponents();

    fixture = TestBed.createComponent(ComunicacionRecibe);
    component = fixture.componentInstance;
    fixture.detectChanges(); // dispara ngOnInit
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.clearAllMocks();
  });

  it('debe crearse', () => {
    expect(component).toBeTruthy();
  });

  it('registra los handlers del bus en ngOnInit', () => {
    expect(bus.handle).toHaveBeenCalledWith(
      'MF_EvidenciasNovedades:activarContador',
      expect.any(Function)
    );
    expect(bus.handle).toHaveBeenCalledWith(
      'MF_EvidenciasNovedades:ActivarContadorResponsive',
      expect.any(Function)
    );
  });

  it('cambia de slide automáticamente cada 6s', () => {
    expect(component.current).toBe(0);
    jest.advanceTimersByTime(6000);
    expect(component.current).toBe(1);
    jest.advanceTimersByTime(6000);
    expect(component.current).toBe(2);
    jest.advanceTimersByTime(6000);
    expect(component.current).toBe(0); // wrap
  });

  it('next/prev hacen wrap correctamente', () => {
    component.current = 2;
    component.next();
    expect(component.current).toBe(0);
    component.prev();
    expect(component.current).toBe(2);
  });

  it('recibirObjActivarContador: con accionInicioFecha válida llama ValidarActivarContador', async () => {
    const spy = jest.spyOn(component, 'ValidarActivarContador');
    const fecha = new Date();
    bus.emit('MF_EvidenciasNovedades:activarContador', {
      data: {
        accionInicioFecha: fecha,
        guia: 'G123',
        entregado: 'false',
        bandera: true,
        estado: 'en ruta',
      },
    });
    expect(spy).toHaveBeenCalledWith(fecha, 'G123', 'false', true);
  });

  it('recibirObjActivarContador: si no hay fecha, desactiva contador', async () => {
    component.mostrarContador = true;
    bus.emit('MF_EvidenciasNovedades:activarContador', {
      data: { accionInicioFecha: null, guia: 'G1', entregado: '', bandera: false },
    });
    expect(component.mostrarContador).toBe(false);
  });

  it('recibirObjActivarContadorResponsive: formatea fecha y delega a ValidarActivarContador', async () => {
    const spy = jest.spyOn(component, 'ValidarActivarContador');
    const fechaISO = '2024-09-01T12:34:56Z';
    bus.emit('MF_EvidenciasNovedades:ActivarContadorResponsive', {
      data: {
        activar: true,
        fecha: fechaISO,
        guia: 'GX',
        entregado: 'false',
      },
    });
    expect(component.mostrarContador).toBe(true);
    // la función convierte a toLocaleDateString('es-ES'), se verifica que se llame con string formateado
    expect(spy).toHaveBeenCalledWith(expect.any(String), 'GX', 'false', true);
  });

  it('ActivarContador: activa contador y actualiza days/hours/minutes/seconds con el tiempo', () => {
    // fijar "ahora"
    const base = new Date('2024-01-01T00:00:00Z');
    jest.setSystemTime(base);
    const futureMs = base.getTime() + 5000; // 5s en el futuro
    component.ActivarContador(futureMs);

    expect(component.mostrarContador).toBe(true);

    // primer tick 500ms
    jest.advanceTimersByTime(500);
    expect(Number(component.seconds)).toBeGreaterThanOrEqual(0);
    expect(component.days).toBeDefined();
    expect(component.hours).toBeDefined();
    expect(component.minutes).toBeDefined();
    expect(component.seconds).toBeDefined();

    // avanzar más allá de la fecha objetivo para que se limpie el intervalo
    jest.advanceTimersByTime(6000);
    // no falla ni deja valores negativos; clamp a '00' si <=0
    expect(['00', '0', '00']).toContain(component.seconds);
  });

  it('HacerCambios: envía request con guia y guid del querystring', async () => {
    // Simular ?emp=EMP001
    const oldLocation = window.location.href;
    delete (window as any).location;
    (window as any).location = new URL('http://localhost/app?emp=EMP001');

    component.guia = 'G-ABC';
    await component.HacerCambios();

    expect(bus.request).toHaveBeenCalledWith(
      'MF_ResultadosConsulta:mostrarDatosPosValidacion',
      {
        data: {
          guia: 'G-ABC',
          guid: 'EMP001',
          accion: 'MF_GestionCambios',
        },
      }
    );

    // restaurar location
    (window as any).location = new URL(oldLocation || 'http://localhost/');
  });

  it('ValidarActivarContador: con entregado vacío activa contador', () => {
    const spy = jest.spyOn(component, 'ActivarContador');
    const fecha = new Date('2024-03-10T10:00:00Z');
    component.ValidarActivarContador(fecha as any, 'GX', '', true);
    expect(spy).toHaveBeenCalledWith(expect.any(Number));
  });

  it('ValidarActivarContador: con entregado "false" activa contador', () => {
    const spy = jest.spyOn(component, 'ActivarContador');
    const fecha = new Date('2024-03-10T10:00:00Z');
    component.ValidarActivarContador(fecha as any, 'GX', 'false', true);
    expect(spy).toHaveBeenCalledWith(expect.any(Number));
  });
});
