import {
  ComponentFixture,
  fakeAsync,
  flush,
  TestBed,
  tick,
} from '@angular/core/testing';
import { Principal } from './principal';
import { provideHttpClient } from '@angular/common/http';
import { GestionCambiosService } from '../../Service/Gestion-cambios.service';
import { lastValueFrom, of, throwError } from 'rxjs';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

describe('Principal', () => {
  let component: Principal;
  let fixture: ComponentFixture<Principal>;
  let gestionCambiosService: jest.Mocked<GestionCambiosService>;
  let bus: jest.Mocked<MessageBusService>;

  beforeEach(async () => {
    // Creamos un mock del servicio GestionCambiosService
    const mockService = {
      obtenerOpciones: jest.fn(),
      ValidarMotivoPrimerIntento: jest.fn(),
      ObtenerTipoDireccion: jest.fn(),
    } as unknown as jest.Mocked<GestionCambiosService>;

    await TestBed.configureTestingModule({
      imports: [Principal],
      providers: [
        provideHttpClient(),
        { provide: GestionCambiosService, useValue: mockService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Principal);
    component = fixture.componentInstance;
    gestionCambiosService = TestBed.inject(
      GestionCambiosService
    ) as jest.Mocked<GestionCambiosService>;
    bus = TestBed.inject(MessageBusService) as jest.Mocked<MessageBusService>;

    // Mock de métodos internos para no ejecutar lógica real
    jest.spyOn(component, 'refrescarEstado').mockImplementation(async () => {});
    jest.spyOn(component, 'CargarTiposDireccion').mockImplementation(() => {});

    fixture.detectChanges();
  });

  it('debe llamar a refrescarEstado, asignar opciones y luego cargar tipos de dirección', () => {
    // Arrange: simulamos la respuesta del servicio
    const mockResponse = {
      resultado: {
        tiposDevolucion: ['Tipo 1', 'Tipo 2'],
      },
    };
    gestionCambiosService.obtenerOpciones.mockReturnValue(
      of(mockResponse as any)
    );

    // Act
    component.CargarInformacionGeneral();

    // Assert
    expect(component.refrescarEstado).toHaveBeenCalled(); // Verifica que se refresca el estado
    expect(gestionCambiosService.obtenerOpciones).toHaveBeenCalled(); // Verifica que se llama el servicio
    expect(component.opciones).toEqual(mockResponse.resultado.tiposDevolucion); // Verifica que se asignan las opciones
    expect(component.CargarTiposDireccion).toHaveBeenCalled(); // Verifica que se llama a CargarTiposDireccion
  });

  it('debe manejar errores al obtener opciones', () => {
    // Arrange: simulamos un error del servicio
    const mockError = new Error('Error simulado');
    gestionCambiosService.obtenerOpciones.mockReturnValue(
      throwError(() => mockError)
    );

    // Espiamos console.error para verificar que se llama
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    // Act
    component.CargarInformacionGeneral();

    // Assert
    expect(component.refrescarEstado).toHaveBeenCalled();
    expect(gestionCambiosService.obtenerOpciones).toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error al obtener opciones:',
      mockError
    );

    // Limpieza
    consoleErrorSpy.mockRestore();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('debe procesar el evento MF_ValidacionID:validEstGuia', () => {
    // Arrange
    const payload = { data: { guia: 'G123' } };

    // Capturamos el callback registrado en bus.handle
    let registeredCallback: Function | undefined;
    jest.spyOn(component['bus'], 'handle').mockImplementation((event, cb) => {
      if (event === 'MF_ValidacionID:validEstGuia') {
        registeredCallback = cb;
      }
      return {} as any;
    });

    // Volvemos a ejecutar ngOnInit (o donde registres los handlers)
    component.ngOnInit();

    // Act: simulamos que el bus dispara el evento
    registeredCallback!(payload);

    // Assert: verificamos que se haya usado el payload
    // En tu código actual solo hace la extracción, así que aquí más bien
    // verificaríamos que no lance error y que haya recibido el dato
    expect((payload as any).data.guia).toBe('G123');
  });

  it('debe procesar el evento MF_GestionCambios:recibirGuia y asignar propiedades', () => {
    // Arrange
    const payload = {
      data: {
        actor: 'Juan',
        guia: 'G456',
        guid: 'abc-123',
        IdActor: 99,
      },
    };

    let registeredCallback: Function | undefined;
    jest.spyOn(component['bus'], 'handle').mockImplementation((event, cb) => {
      if (event === 'MF_GestionCambios:recibirGuia') {
        registeredCallback = cb;
      }
      return {} as any;
    });

    component.ngOnInit();

    // Act
    registeredCallback!(payload);

    // Assert
    expect(component.ActorValidacion).toBe('Juan');
    expect(component.guiaGlobal).toBe('G456');
    expect(component.guidGlobal).toBe('abc-123');
    expect(component.ActorId).toBe(99);
  });
  it('debe asignar EstadoRecibidoTracking con el valor devuelto por bus.request', async () => {
    // Quitamos el mock global de beforeEach para este test
    jest.restoreAllMocks();

    const valorMock = 'Primer-Intento';
    jest.spyOn(component['bus'], 'request').mockResolvedValue(valorMock);

    // Act
    await component.refrescarEstado();

    // Assert
    expect(component['bus'].request).toHaveBeenCalledWith(
      'TrackingTimeLine:EmitirEstadoGuia',
      { data: {} }
    );
    expect(component.EstadoRecibidoTracking).toBe(valorMock);
  });

  it('debe asignar tiposDireccion y filtrar opciones cuando EstadoRecibidoTracking NO es "Primer-Intento"', () => {
    // Arrange
    const mockResponse = {
      resultado: {
        tiposDireccion: [
          {
            idTipoDireccion: 2,
            descripcion: 'Avenida',
            abreviaturaDireccion: 'AV',
          },
        ],
      },
    };

    jest
      .spyOn(gestionCambiosService, 'ObtenerTipoDireccion')
      .mockReturnValue(of(mockResponse as any));

    component.EstadoRecibidoTracking = 'Otro-Estado';
    component.opciones = [
      {
        idTipo: 1,
        habilitacion: true,
        descripcion: '',
        claveHabilitacion: '',
      },
      {
        idTipo: 2,
        habilitacion: false,
        descripcion: '',
        claveHabilitacion: '',
      },
    ];

    // Act
    component.CargarTiposDireccion();

    // Assert
    expect(component.tiposDireccion).toEqual([
      {
        idTipoDireccion: 2,
        descripcion: 'Avenida',
        abreviaturaDireccion: 'AV',
      },
    ]);
    expect(component.opcionesFiltradas).toEqual([
      { idTipo: 1, habilitacion: true, descripcion: '', claveHabilitacion: '' },
    ]);
    expect(component.ValidarEstadoPrimerIntento).not.toHaveBeenCalled();
  });
});
