import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { TrackingTimeline } from './TrackingTimeline';
import { TrackingService } from '../services/tracking.service';
import { TrackingEtapasService } from '../services/tracking-etapas.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { EtapaEstado } from '../enums/etapa.enum';

// Mock data
const mockEtapas = [
  { fecha: '2025-01-01' },
  { fecha: '2025-01-02' },
  { fecha: undefined }
];

describe('TrackingTimeline', () => {
  let component: TrackingTimeline;
  let fixture: ComponentFixture<TrackingTimeline>;

  // Mocks
  const trackingServiceMock = {
    obtenerTracking: jest.fn()
  };

  const etapasServiceMock = {
    construirEtapas: jest.fn().mockReturnValue(mockEtapas),
    obtenerIndiceUltimaEtapaConFecha: jest.fn().mockReturnValue(1)
  };

  const busMock = {
    handle: jest.fn((_, callback) => {
      (busMock as any)._callback = callback;
    }),
    request: jest.fn().mockResolvedValue({})
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule, // ✅ Fix for "_HttpClient" provider issue
        TrackingTimeline // Standalone component import
      ],
      providers: [
        { provide: TrackingService, useValue: trackingServiceMock },
        { provide: TrackingEtapasService, useValue: etapasServiceMock },
        { provide: MessageBusService, useValue: busMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TrackingTimeline);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('alScroll should set blur flags correctly', () => {
    const contenedor = {
      scrollLeft: 10,
      scrollWidth: 200,
      clientWidth: 100
    } as HTMLElement;

    component.alScroll(contenedor);
    expect(component.mostrarDesvanecerIzquierda).toBe(true);
    expect(component.mostrarDesvanecerDerecha).toBe(true);
  });

  it('calcularAnchoProgreso should handle all cases', () => {
    component.etapas = [
      { titulo: '', fecha: null, estado: EtapaEstado.Pendiente, color: '' },
      { titulo: '', fecha: null, estado: EtapaEstado.Pendiente, color: '' }
    ];
    expect(component.calcularAnchoProgreso(1)).toContain('%');
    expect(component.calcularAnchoProgreso(2)).toContain('%');
    expect(component.calcularAnchoProgreso(3)).toContain('%');
    expect(component.calcularAnchoProgreso(99)).toContain('%');

    component.etapas = [
      { titulo: '', fecha: null, estado: EtapaEstado.Pendiente, color: '' }
    ];
    expect(component.calcularAnchoProgreso(1)).toBe('0%');
  });

  it('ngOnInit should call obtenerTracking when bus event is triggered', async () => {
    const mockResponse = {
      operacionExitosa: true,
      resultado: {
        estado: EstadoTracking.EntregaOficina,
        primerIntento: '2025-01-01',
        entregado: 'true'
      }
    };

    trackingServiceMock.obtenerTracking.mockReturnValue(of(mockResponse));

    component.ngOnInit();
    await (busMock as any)._callback({ guia: 'ABC123' });

    expect(trackingServiceMock.obtenerTracking).toHaveBeenCalledWith('ABC123');
    expect(etapasServiceMock.construirEtapas).toHaveBeenCalled();
    expect(etapasServiceMock.obtenerIndiceUltimaEtapaConFecha).toHaveBeenCalled();
    expect(busMock.request).toHaveBeenCalledWith(
      'EntregaFallida:mostrarEntregaFallida',
      expect.any(Object)
    );
  });

  it('ngOnInit should handle case when operacionExitosa is false', async () => {
    trackingServiceMock.obtenerTracking.mockReturnValue(
      of({ operacionExitosa: false })
    );
    component.ngOnInit();
    await (busMock as any)._callback({ guia: 'FAIL1' });
    expect(busMock.request).not.toHaveBeenCalledWith(
      'EntregaFallida:mostrarEntregaFallida',
      expect.any(Object)
    );
  });

  it('ngOnInit should handle HTTP error gracefully', async () => {
    trackingServiceMock.obtenerTracking.mockReturnValue(
      throwError(() => new Error('HTTP fail'))
    );
    component.ngOnInit();
    await (busMock as any)._callback({ guia: 'FAIL2' });
    expect(trackingServiceMock.obtenerTracking).toHaveBeenCalled();
  });

  it('verHistorial should request historial from bus', async () => {
    component['guiaRecibida'] = 'XYZ789';
    await component.verHistorial();
    expect(busMock.request).toHaveBeenCalledWith(
      'MF_OrquestadorPrincipal:accionadorMF',
      expect.any(Object)
    );
  });

  it('ActivarContador should send correct payload', async () => {
    component['guiaRecibida'] = 'GUIDE123';
    component.resultadoRespuesta = {
      estado: EstadoTracking.EntregaOficina,
      primerIntento: '2025-01-01',
      entregado: 'true'
    } as any;
    await component.ActivarContador();
    expect(busMock.request).toHaveBeenCalledWith(
      'MF_EvidenciasNovedades:activarContador',
      expect.any(Object)
    );
  });
});
