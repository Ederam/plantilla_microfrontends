import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SeleccionMedioComponent } from './seleccionMedio.component';
import { of, throwError } from 'rxjs';
import { ValidacionService } from '../../services/validacion.service';
import { ConsultarMediosService } from '../../services/consultar-medios.service';
import { GenerarOtpService } from '../../services/generar-otp.service';

describe('SeleccionMedioComponent', () => {
  let component: SeleccionMedioComponent;
  let fixture: ComponentFixture<SeleccionMedioComponent>;

  const setPasoMock = jest.fn();
  const setMedioMock = jest.fn();
  const setDatosContactoMock = jest.fn();

  const validacionServiceMock = {
    actorSeleccionado: 1,
    numeroGuia: '123',
    guid: 'abc',
    medioSeleccionado: 1,
    setPaso: setPasoMock,
    setMedio: setMedioMock,
    setDatosContacto: setDatosContactoMock,
  };

  const consultarMediosServiceMock = {
    ConsultarMedios: jest.fn(),
  };

  const generarOtpServiceMock = {
    GenerarOtp: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SeleccionMedioComponent],
      providers: [
        { provide: ValidacionService, useValue: validacionServiceMock },
        { provide: ConsultarMediosService, useValue: consultarMediosServiceMock },
        { provide: GenerarOtpService, useValue: generarOtpServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SeleccionMedioComponent);
    component = fixture.componentInstance;

    // Reset mocks before each test
    jest.clearAllMocks();
  });

  describe('ngOnInit', () => {
    it('debe redirigir al paso 1 si faltan datos', () => {
      validacionServiceMock.actorSeleccionado = undefined!;
      component.ngOnInit();
      expect(setPasoMock).toHaveBeenCalledWith(1);

      validacionServiceMock.actorSeleccionado = 1; // restaurar
    });

    it('debe asignar correo y celular si la consulta es exitosa', () => {
      const mockResp = {
        resultado: {
          correoEnmascarado: 'xcorreoZ',
          celularEnmascarado: '123****789',
        },
      };

      consultarMediosServiceMock.ConsultarMedios.mockReturnValue(of(mockResp));

      component.ngOnInit();

      expect(component.correo).toBe('x******Z');
      expect(component.celular).toBe('123****789');
      expect(setDatosContactoMock).toHaveBeenCalledWith({
        correo: 'x******Z',
        celular: '123****789',
      });
    });

    it('debe manejar error al consultar medios', () => {
      consultarMediosServiceMock.ConsultarMedios.mockReturnValue(throwError(() => new Error('fallo')));

      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
      component.ngOnInit();

      expect(component.correo).toBe('Sin correo');
      expect(component.celular).toBe('Sin celular');
      expect(errorSpy).toHaveBeenCalledWith('Error al consultar datos de contacto', expect.any(Error));

      errorSpy.mockRestore();
    });
  });

  describe('recortarTexto', () => {
    it('debe recortar correctamente textos largos', () => {
      const resultado = component.recortarTexto('abcdefghiZ');
      expect(resultado).toBe('a*******Z');
    });

    it('debe manejar textos muy cortos', () => {
      const resultado = component.recortarTexto('az');
      expect(resultado).toBe('aZ');
    });
  });

  describe('seleccionar', () => {
    it('debe seleccionar medio, generar OTP y avanzar al paso 3', () => {
      const generarOtpSpy = jest.spyOn(component, 'generarYEnviarOtp').mockImplementation(() => undefined);
      component.seleccionar(2);
      expect(setMedioMock).toHaveBeenCalledWith(2);
      expect(generarOtpSpy).toHaveBeenCalled();
      expect(setPasoMock).toHaveBeenCalledWith(3);
    });
  });

  describe('generarYEnviarOtp', () => {
    it('debe lanzar error si no hay actor', () => {
      validacionServiceMock.actorSeleccionado = undefined!;
      expect(() => component.generarYEnviarOtp()).toThrowError('Actor no definido');
      validacionServiceMock.actorSeleccionado = 1;
    });

    it('debe lanzar error si no hay medio', () => {
      validacionServiceMock.medioSeleccionado = undefined!;
      expect(() => component.generarYEnviarOtp()).toThrowError('Medio no definido');
      validacionServiceMock.medioSeleccionado = 1;
    });

    it('debe generar y enviar OTP exitosamente', () => {
      generarOtpServiceMock.GenerarOtp.mockReturnValue(of({}));
      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
      component.generarYEnviarOtp();
      expect(generarOtpServiceMock.GenerarOtp).toHaveBeenCalled();
      logSpy.mockRestore();
    });

    it('debe manejar error al generar OTP', () => {
      generarOtpServiceMock.GenerarOtp.mockReturnValue(throwError(() => new Error('fallo')));
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
      component.generarYEnviarOtp();
      expect(errorSpy).toHaveBeenCalledWith('Error generando OTP:', expect.any(Error));
      errorSpy.mockRestore();
    });
  });

  describe('exponerServicios', () => {
    it('debe exponer los servicios', () => {
      const servicios = component.exponerServicios();
      expect(servicios.validacionService).toBe(validacionServiceMock);
      expect(servicios.consultarMediosService).toBe(consultarMediosServiceMock);
      expect(servicios.generarOtpService).toBe(generarOtpServiceMock);
    });
  });
});
