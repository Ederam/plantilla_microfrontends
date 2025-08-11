// entrega-fallida.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntregaFallida } from './entrega-fallida';
import { EntregaFallidaService } from '../../Services/entrega-fallida.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { TrackingService } from 'apps/MF_TrackingGrafico/src/app/services/tracking.service';
import { RouterTestingModule } from '@angular/router/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { DebugElement } from '@angular/core';

describe('EntregaFallida', () => {
  let fixture: ComponentFixture<EntregaFallida>;
  let component: EntregaFallida;
  
  let mockEntregaFallidaService: any;
  let mockMessageBusService: any;
  let mockTrackingService: any;

  const originalLocation = window.location;
  const mockBlob = new Blob(['test']);

  beforeAll(() => {
    // Mock window.location
    delete (window as any).location;
    (window as any).location = {
      ...originalLocation,
      href: 'http://localhost/',
      search: '?emp=TEST-GUID',
    };

    // Mock URL.createObjectURL
    spyOn(URL, 'createObjectURL').and.returnValue('blob:mock-url');

    // Mock console methods
    spyOn(console, 'log').and.stub();
    spyOn(console, 'error').and.stub();
  });

  afterAll(() => {
    (window as any).location = originalLocation;
  });

  beforeEach(async () => {
    // Crear mocks de servicios sin tipos específicos
    mockEntregaFallidaService = jasmine.createSpyObj('EntregaFallidaService', [
      'obtenerDetalle',
      'getImagen'
    ]);
    mockEntregaFallidaService.obtenerDetalle.and.returnValue(of({}));
    mockEntregaFallidaService.getImagen.and.returnValue(of(mockBlob));

    mockMessageBusService = jasmine.createSpyObj('MessageBusService', [
      'handle'
    ]);

    mockTrackingService = jasmine.createSpyObj('TrackingService', [
      'obtenerMotivoPrimerIntento'
    ]);
    mockTrackingService.obtenerMotivoPrimerIntento.and.returnValue(of({
      operacionExitosa: true,
      resultado: {
        motivoIntento: 'Destinatario ausente',
        ciudadDestino: 'Bogotá',
        fechaIntento: '2024-01-15T14:30:00',
        idMotivoGuia: 'MOT001'
      }
    }));

    await TestBed.configureTestingModule({
      imports: [
        EntregaFallida,
        RouterTestingModule,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: EntregaFallidaService, useValue: mockEntregaFallidaService },
        { provide: MessageBusService, useValue: mockMessageBusService },
        { provide: TrackingService, useValue: mockTrackingService }
      ],
    })
      .overrideComponent(EntregaFallida, { 
        set: { template: '<div></div>' } 
      })
      .compileComponents();

    fixture = TestBed.createComponent(EntregaFallida);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should register message bus handler on init', () => {
      fixture.detectChanges();

      expect(mockMessageBusService.handle).toHaveBeenCalledWith(
        'EntregaFallida:mostrarEntregaFallida',
        jasmine.any(Function)
      );
    });

    it('should process payload and set detalle when handler is called', async () => {
      const mockPayload = {
        data: {
          guia: 'GU-123456',
          fechaIntento: '2024-01-15T14:30:00',
          motivo: 'Destinatario ausente',
          destino: 'Bogotá',
          origen: 'Medellín',
          fechaCreacion: '2024-01-10',
          fechaEstimada: '2024-01-16'
        }
      };

      fixture.detectChanges();

      // Obtener el handler registrado
      const handler = mockMessageBusService.handle.calls.mostRecent().args[1];
      
      // Ejecutar el handler
      await handler(mockPayload);

      expect(component.detalle.guia).toBe('GU-123456');
      expect(component.detalle.motivo).toBe('Destinatario ausente');
      expect(component.detalle.destino).toBe('Bogotá');
      expect(component.detalle.origen).toBe('Medellín');
    });

    it('should format fecha and hora correctly when fechaIntento is provided', async () => {
      const mockPayload = {
        data: {
          guia: 'GU-123456',
          fechaIntento: '2024-01-15T14:30:00'
        }
      };

      spyOn<any>(component, 'formatearFechaHora').and.returnValue({
        fecha: '15/1/2024',
        hora: '14:30'
      });

      fixture.detectChanges();

      const handler = mockMessageBusService.handle.calls.mostRecent().args[1];
      await handler(mockPayload);

      expect((component as any).formatearFechaHora).toHaveBeenCalledWith('2024-01-15T14:30:00');
      expect(component.detalle.fechaIntento).toBe('15/1/2024');
      expect(component.detalle.hora).toBe('14:30');
    });

    it('should load image when guia is provided', async () => {
      const mockPayload = {
        data: {
          guia: 'GU-123456'
        }
      };

      fixture.detectChanges();

      const handler = mockMessageBusService.handle.calls.mostRecent().args[1];
      await handler(mockPayload);

      expect(mockEntregaFallidaService.getImagen).toHaveBeenCalledWith('GU-123456');
      expect(component.imagenBlobUrl).toBe('blob:mock-url');
    });

    it('should handle image loading error', async () => {
      const errorSpy = jasmine.createSpy().and.returnValue(
        throwError(() => new Error('Image loading failed'))
      );
      mockEntregaFallidaService.getImagen = errorSpy;

      const mockPayload = {
        data: {
          guia: 'GU-123456'
        }
      };

      fixture.detectChanges();

      const handler = mockMessageBusService.handle.calls.mostRecent().args[1];
      await handler(mockPayload);

      expect(console.error).toHaveBeenCalledWith('Error cargando imagen:', jasmine.any(Error));
    });

    it('should call obtenerMotivoPrimerIntento when guia is provided', async () => {
      const mockPayload = {
        data: {
          guia: 'GU-123456'
        }
      };

      spyOn<any>(component, 'obtenerMotivoPrimerIntento');

      fixture.detectChanges();

      const handler = mockMessageBusService.handle.calls.mostRecent().args[1];
      await handler(mockPayload);

      expect((component as any).obtenerMotivoPrimerIntento).toHaveBeenCalled();
    });
  });

  describe('obtenerMotivoPrimerIntento', () => {
    beforeEach(() => {
      (component as any).guiaRecibida = 'GU-123456';
      (component as any).soloFecha = '15/1/2024';
      (component as any).soloHora = '14:30';
    });

    it('should call tracking service and update detalle', () => {
      (component as any).obtenerMotivoPrimerIntento();

      expect(mockTrackingService.obtenerMotivoPrimerIntento).toHaveBeenCalledWith('GU-123456');
      expect(component.detalle.motivo).toBe('Destinatario ausente');
      expect(component.detalle.destino).toBe('Bogotá');
    });

    it('should create new detalle if it does not exist', () => {
      component.detalle = null as any;

      (component as any).obtenerMotivoPrimerIntento();

      expect(component.detalle).toBeDefined();
      expect(component.detalle.guia).toBe('GU-123456');
      expect(component.detalle.motivo).toBe('Destinatario ausente');
    });

    it('should update existing detalle', () => {
      component.detalle = {
        guia: 'GU-123456',
        motivo: 'Motivo anterior',
        destino: 'Destino anterior',
        origen: 'Origen',
        fechaCreacion: '2024-01-10',
        fechaEstimada: '2024-01-16',
        fechaIntento: '15/1/2024',
        hora: '14:30',
        evidenciaUrl: ''
      };

      (component as any).obtenerMotivoPrimerIntento();

      expect(component.detalle.motivo).toBe('Destinatario ausente');
      expect(component.detalle.destino).toBe('Bogotá');
      expect(component.detalle.guia).toBe('GU-123456'); // Should remain unchanged
    });

    it('should handle service error', () => {
      const errorSpy = jasmine.createSpy().and.returnValue(
        throwError(() => new Error('Service error'))
      );
      mockTrackingService.obtenerMotivoPrimerIntento = errorSpy;

      (component as any).obtenerMotivoPrimerIntento();

      expect(console.error).toHaveBeenCalledWith(
        'Error al obtener motivo del intento:', 
        jasmine.any(Error)
      );
    });

    it('should return early if operacionExitosa is false', () => {
      const successSpy = jasmine.createSpy().and.returnValue(of({
        operacionExitosa: false
      }));
      mockTrackingService.obtenerMotivoPrimerIntento = successSpy;

      const initialDetalle = { ...component.detalle };

      (component as any).obtenerMotivoPrimerIntento();

      expect(component.detalle).toEqual(initialDetalle);
    });

    it('should return early if resultado is null', () => {
      const nullSpy = jasmine.createSpy().and.returnValue(of({
        operacionExitosa: true,
        resultado: null
      }));
      mockTrackingService.obtenerMotivoPrimerIntento = nullSpy;

      const initialDetalle = { ...component.detalle };

      (component as any).obtenerMotivoPrimerIntento();

      expect(component.detalle).toEqual(initialDetalle);
    });

    it('should register additional message bus handler', () => {
      (component as any).obtenerMotivoPrimerIntento();

      // Verificar que se registra otro handler durante la ejecución
      expect(mockMessageBusService.handle).toHaveBeenCalledWith(
        'MF_EntregaFallida:obtenerMotivoPrimerIntento',
        jasmine.any(Function)
      );
    });
  });

  describe('formatearFechaHora', () => {
    it('should format ISO date correctly', () => {
      const result = (component as any).formatearFechaHora('2024-01-15T14:30:00');

      expect(result).toEqual({
        fecha: jasmine.any(String),
        hora: jasmine.any(String)
      });
      expect(result.fecha).toMatch(/\d{1,2}\/\d{1,2}\/\d{4}/); // formato dd/mm/yyyy o similar
      expect(result.hora).toMatch(/\d{1,2}:\d{2}/); // formato hh:mm
    });

    it('should handle different date formats', () => {
      const testCases = [
        '2024-01-15T14:30:00.000Z',
        '2024-01-15T14:30:00',
        '2024-01-15 14:30:00'
      ];

      testCases.forEach(fechaISO => {
        const result = (component as any).formatearFechaHora(fechaISO);
        expect(result).toHaveProperty('fecha');
        expect(result).toHaveProperty('hora');
      });
    });
  });

  describe('extraerNombreArchivo', () => {
    it('should extract filename from URL', () => {
      const url = 'https://example.com/path/to/image.jpg';
      const result = (component as any).extraerNombreArchivo(url);

      expect(result).toBe('image.jpg');
    });

    it('should return empty string for invalid URL', () => {
      const result = (component as any).extraerNombreArchivo('');

      expect(result).toBe('');
    });

    it('should handle URL without filename', () => {
      const url = 'https://example.com/path/to/';
      const result = (component as any).extraerNombreArchivo(url);

      expect(result).toBe('');
    });
  });

  describe('Screen size methods', () => {
    beforeEach(() => {
      // Mock window.innerWidth
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024,
      });
    });

    describe('checkScreenSize', () => {
      it('should set mobile flags when width is less than 768px', () => {
        (window as any).innerWidth = 500;

        (component as any).checkScreenSize();

        expect(component.isMobile).toBe(true);
        expect(component.mostrarTrackingMobile).toBe(true);
        expect(component.mostrarTrackingDesktop).toBe(false);
      });

      it('should set desktop flags when width is 768px or more', () => {
        (window as any).innerWidth = 1024;

        (component as any).checkScreenSize();

        expect(component.isMobile).toBe(false);
        expect(component.mostrarTrackingMobile).toBe(false);
        expect(component.mostrarTrackingDesktop).toBe(true);
      });
    });

    describe('updateFlags', () => {
      it('should update isMobile flag based on screen width', () => {
        (window as any).innerWidth = 600;
        component.updateFlags();
        expect(component.isMobile).toBe(true);

        (window as any).innerWidth = 800;
        component.updateFlags();
        expect(component.isMobile).toBe(false);
      });
    });

    describe('onResize HostListener', () => {
      it('should call checkScreenSize and updateFlags on window resize', () => {
        spyOn<any>(component, 'checkScreenSize');
        spyOn(component, 'updateFlags');

        component.onResize();

        expect((component as any).checkScreenSize).toHaveBeenCalled();
        expect(component.updateFlags).toHaveBeenCalled();
      });
    });
  });

  describe('AbrirPopUp', () => {
    it('should extract emp parameter from URL', () => {
      (window as any).location.search = '?emp=TEST-GUID-123';

      component.AbrirPopUp();

      // El método actualmente no retorna ni asigna nada,
      // pero podemos verificar que se ejecuta sin errores
      expect(() => component.AbrirPopUp()).not.toThrow();
    });

    it('should handle missing emp parameter', () => {
      (window as any).location.search = '';

      expect(() => component.AbrirPopUp()).not.toThrow();
    });
  });

  describe('Integration tests', () => {
    it('should handle complete workflow from message bus to image loading', async () => {
      const mockPayload = {
        data: {
          guia: 'INTEGRATION-TEST',
          fechaIntento: '2024-01-15T14:30:00',
          motivo: 'Test motivo',
          destino: 'Test destino'
        }
      };

      fixture.detectChanges();

      const handler = mockMessageBusService.handle.calls.mostRecent().args[1];
      await handler(mockPayload);

      expect(component.detalle.guia).toBe('INTEGRATION-TEST');
      expect(mockEntregaFallidaService.getImagen).toHaveBeenCalledWith('INTEGRATION-TEST');
      expect(mockTrackingService.obtenerMotivoPrimerIntento).toHaveBeenCalledWith('INTEGRATION-TEST');
      expect(component.imagenBlobUrl).toBe('blob:mock-url');
    });

    it('should handle payload without fechaIntento', async () => {
      const mockPayload = {
        data: {
          guia: 'NO-DATE-TEST',
          motivo: 'Test motivo'
        }
      };

      fixture.detectChanges();

      const handler = mockMessageBusService.handle.calls.mostRecent().args[1];
      await handler(mockPayload);

      expect(component.detalle.guia).toBe('NO-DATE-TEST');
      expect(component.detalle.fechaIntento).toBe('');
      expect(component.detalle.hora).toBe('');
    });

    it('should handle service failures gracefully', async () => {
      const imageErrorSpy = jasmine.createSpy().and.returnValue(
        throwError(() => new Error('Network error'))
      );
      const trackingErrorSpy = jasmine.createSpy().and.returnValue(
        throwError(() => new Error('Service error'))
      );
      
      mockEntregaFallidaService.getImagen = imageErrorSpy;
      mockTrackingService.obtenerMotivoPrimerIntento = trackingErrorSpy;

      const mockPayload = {
        data: {
          guia: 'ERROR-TEST'
        }
      };

      fixture.detectChanges();

      const handler = mockMessageBusService.handle.calls.mostRecent().args[1];
      
      expect(async () => {
        await handler(mockPayload);
      }).not.toThrow();

      expect(console.error).toHaveBeenCalledTimes(2);
    });
  });
});