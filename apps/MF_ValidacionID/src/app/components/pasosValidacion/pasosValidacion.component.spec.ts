import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PasosValidacionComponent } from './pasosValidacion.component';
import { ValidacionService } from '../validacion/validacion.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { of } from 'rxjs';
import { RespuestaDto } from '../../modelos/modelosValidacionID';

// Mocks en Jest
const validacionServiceMock = {
  pasoActualObs: jest.fn(() => of(1)),
  setNumeroGuia: jest.fn(),
  setPaso: jest.fn(),
  estaBloqueado: jest.fn(() => false),
  modalBloqueoCerrado: false,
  cerrarBloqueoModal: jest.fn(),
  tiempoRestante: jest.fn(() => 0),
};

const messageBusServiceMock = {
  handle: jest.fn((_event: string, cb: (payload: { data: { guia: string; guid: string; accion: string } }) => void) => {
    // simula suscripción
  }),
  request: jest.fn(() => Promise.resolve({} as RespuestaDto)),
};

describe('PasosValidacionComponent (Jest)', () => {
  let component: PasosValidacionComponent;
  let fixture: ComponentFixture<PasosValidacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PasosValidacionComponent],
      providers: [
        { provide: ValidacionService, useValue: validacionServiceMock },
        { provide: MessageBusService, useValue: messageBusServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PasosValidacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe avanzar un paso correctamente', () => {
    component.pasoActual = 1;
    component.avanzarPaso();
    expect(component.pasoActual).toBe(2);
  });

  it('debe volver a un paso anterior con irAPaso', () => {
    component.pasoActual = 3;
    component.irAPaso(2);
    expect(component.pasoActual).toBe(2);
  });

  it('debe calcular correctamente el progreso en píxeles', () => {
    component.pasoActual = 2;
    expect(component.progresoPx).toBe(50);
  });

  it('debe detectar que no está bloqueado por defecto', () => {
    expect(component.bloqueado).toBe(false);
  });

  it('debe retornar texto de tiempo restante cuando hay segundos', () => {
    validacionServiceMock.tiempoRestante.mockReturnValue(65);
    expect(component.tiempoRestanteDesbloqueo).toContain('1 minuto');
  });

  it('debe retornar "en breve" si tiempo es cero o negativo', () => {
    validacionServiceMock.tiempoRestante.mockReturnValue(0);
    expect(component.tiempoRestanteDesbloqueo).toBe('en breve');
  });
});
