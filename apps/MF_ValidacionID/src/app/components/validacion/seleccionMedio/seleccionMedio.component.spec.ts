import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { SeleccionMedioComponent } from './seleccionMedio.component';
import { ValidacionService } from '../validacion.service';
import { ConsultarMediosService } from '../../services/consultar-medios';
import { GenerarOtpService } from '../../services/generar-otp';
import { HttpClient } from '@angular/common/http';

describe('SeleccionMedioComponent (Jest)', () => {
  let component: SeleccionMedioComponent;
  let fixture: ComponentFixture<SeleccionMedioComponent>;

  let validacionServiceMock: jest.Mocked<ValidacionService>;
  let consultarMediosServiceMock: jest.Mocked<ConsultarMediosService>;
  let generarOtpServiceMock: jest.Mocked<GenerarOtpService>;

  beforeEach(async () => {
    validacionServiceMock = {
      actorSeleccionado: 1,
      numeroGuia: '123456',
      guid: 'mock-guid',
      setPaso: jest.fn(),
      setDatosContacto: jest.fn(),
      setMedio: jest.fn(),
      medioSeleccionado: 1,
    } as unknown as jest.Mocked<ValidacionService>;

    consultarMediosServiceMock = {
      ConsultarMedios: jest.fn(),
    } as unknown as jest.Mocked<ConsultarMediosService>;

    generarOtpServiceMock = {
      GenerarOtp: jest.fn(),
    } as unknown as jest.Mocked<GenerarOtpService>;

    await TestBed.configureTestingModule({
      declarations: [SeleccionMedioComponent],
      providers: [
        { provide: ValidacionService, useValue: validacionServiceMock },
        { provide: ConsultarMediosService, useValue: consultarMediosServiceMock },
        { provide: GenerarOtpService, useValue: generarOtpServiceMock },
        { provide: HttpClient, useValue: {} }, // no se usa directamente
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SeleccionMedioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit debe redirigir al paso 1 si faltan datos', () => {
    validacionServiceMock.actorSeleccionado = undefined as any;
    component.ngOnInit();
    expect(validacionServiceMock.setPaso).toHaveBeenCalledWith(1);
  });

  it('ngOnInit debe asignar correo y celular correctamente', () => {
    const mockResp = {
      resultado: {
        correoEnmascarado: 'a***z',
        celularEnmascarado: '123***456',
      },
    };
    consultarMediosServiceMock.ConsultarMedios.mockReturnValue(of(mockResp));
    component.ngOnInit();
    expect(component.correo).toBe('a***z'); // se recorta luego
    expect(component.celular).toBe('123***456');
    expect(validacionServiceMock.setDatosContacto).toHaveBeenCalledWith({
      correo: 'a***z',
      celular: '123***456',
    });
  });

  it('ngOnInit debe manejar error al consultar medios', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    consultarMediosServiceMock.ConsultarMedios.mockReturnValue(throwError(() => new Error('error')));
    component.ngOnInit();
    expect(component.correo).toBe('Sin correo');
    expect(component.celular).toBe('Sin celular');
  });

  it('recortarTexto debe ocultar correctamente el texto', () => {
    const resultado = component.recortarTexto('abcdefghi');
    expect(resultado).toMatch(/^a\*+i$/);
  });

  it('seleccionar debe llamar a setMedio, generarOtp y avanzar de paso', () => {
    generarOtpServiceMock.GenerarOtp.mockReturnValue(of({}));
    component.seleccionar(1);
    expect(validacionServiceMock.setMedio).toHaveBeenCalledWith(1);
    expect(generarOtpServiceMock.GenerarOtp).toHaveBeenCalled();
    expect(validacionServiceMock.setPaso).toHaveBeenCalledWith(3);
  });

  it('generarYEnviarOtp debe lanzar error si falta actor', () => {
    validacionServiceMock.actorSeleccionado = undefined as any;
    expect(() => component.generarYEnviarOtp()).toThrow('Actor no definido');
  });

  it('generarYEnviarOtp debe lanzar error si falta medio', () => {
    validacionServiceMock.medioSeleccionado = undefined as any;
    expect(() => component.generarYEnviarOtp()).toThrow('Medio no definido');
  });

  it('generarYEnviarOtp debe manejar error en la suscripción', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    generarOtpServiceMock.GenerarOtp.mockReturnValue(throwError(() => new Error('falló')));
    expect(() => component.generarYEnviarOtp()).not.toThrow();
  });
});
