import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SeleccionActorComponent } from './seleccionActor.component';
import { ValidacionService } from '../validacion.service';

describe('SeleccionActorComponent (Jest)', () => {
  let component: SeleccionActorComponent;
  let fixture: ComponentFixture<SeleccionActorComponent>;
  let validacionServiceMock: jest.Mocked<ValidacionService>;

  beforeEach(async () => {
    validacionServiceMock = {
      debeMostrarModalBloqueo: jest.fn(),
      setActor: jest.fn(),
      forzarMostrarModalBloqueo: jest.fn(),
      setPaso: jest.fn(),
    } as unknown as jest.Mocked<ValidacionService>;

    await TestBed.configureTestingModule({
      imports: [SeleccionActorComponent],
      providers: [{ provide: ValidacionService, useValue: validacionServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(SeleccionActorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe forzar el modal de bloqueo si el actor está bloqueado', () => {
    validacionServiceMock.debeMostrarModalBloqueo.mockReturnValue(true);

    component.seleccionar(1);

    expect(validacionServiceMock.setActor).toHaveBeenCalledWith(1);
    expect(validacionServiceMock.forzarMostrarModalBloqueo).toHaveBeenCalled();
    expect(validacionServiceMock.setPaso).not.toHaveBeenCalled();
  });

  it('debe avanzar al paso 2 si el actor no está bloqueado', () => {
    validacionServiceMock.debeMostrarModalBloqueo.mockReturnValue(false);

    component.seleccionar(2);

    expect(validacionServiceMock.setActor).toHaveBeenCalledWith(2);
    expect(validacionServiceMock.forzarMostrarModalBloqueo).not.toHaveBeenCalled();
    expect(validacionServiceMock.setPaso).toHaveBeenCalledWith(2);
  });
});
