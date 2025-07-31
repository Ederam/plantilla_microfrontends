import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PasosValidacionComponent } from './pasosValidacion.component';
import { ValidacionService } from '../validacion/validacion.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { of } from 'rxjs';
import { RespuestaDto } from '../../modelos/modelosValidacionID';

// Mocks simples
class ValidacionServiceMock {
  pasoActualObs = () => of(1);
  setNumeroGuia = jasmine.createSpy();
  setPaso = jasmine.createSpy();
  estaBloqueado = () => false;
  modalBloqueoCerrado = false;
  cerrarBloqueoModal = jasmine.createSpy();
  tiempoRestante = () => 0;
}

class MessageBusServiceMock {
    handle = jasmine.createSpy().and.callFake(
        (_event: string, cb: (payload: { data: { guia: string; guid: string; accion: string } }) => void) => {
            //Prueba
        }
    );
  request = jasmine.createSpy().and.returnValue(Promise.resolve({} as RespuestaDto));
}

describe('PasosValidacionComponent', () => {
  let component: PasosValidacionComponent;
  let fixture: ComponentFixture<PasosValidacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PasosValidacionComponent],
      providers: [
        { provide: ValidacionService, useClass: ValidacionServiceMock },
        { provide: MessageBusService, useClass: MessageBusServiceMock },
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
    const mock = TestBed.inject(ValidacionService) as any;
    mock.tiempoRestante = () => 65;
    expect(component.tiempoRestanteDesbloqueo).toContain('1 minuto');
  });

  it('debe retornar "en breve" si tiempo es cero o negativo', () => {
    const mock = TestBed.inject(ValidacionService) as any;
    mock.tiempoRestante = () => 0;
    expect(component.tiempoRestanteDesbloqueo).toBe('en breve');
  });
});
