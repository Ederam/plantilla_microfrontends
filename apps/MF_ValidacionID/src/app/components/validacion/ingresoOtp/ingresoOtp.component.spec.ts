import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IngresoOtpComponent } from './ingresoOtp.component';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { ValidacionService } from '../validacion.service';
import { ValidarOtpService } from '../../services/validar-otp.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ValidarOtpResponse } from '../../modelos/validar-otp-response.model';

describe('IngresoOtpComponent (Jest)', () => {
  let component: IngresoOtpComponent;
  let fixture: ComponentFixture<IngresoOtpComponent>;
  let validarOtpServiceMock: jest.Mocked<ValidarOtpService>;
  let validacionServiceMock: jest.Mocked<ValidacionService>;
  let busMock: jest.Mocked<MessageBusService>;

  beforeEach(async () => {
    validarOtpServiceMock = {
      ValidarOtp: jest.fn()
    } as jest.Mocked<ValidarOtpService>;

    validacionServiceMock = {
      bloquearIntento: jest.fn(),
      forzarMostrarModalBloqueo: jest.fn(),
      setPaso: jest.fn(),
      guid: 'mock-guid',
      numeroGuia: '123456',
      actorSeleccionado: 1,
      medioSeleccionado: 1,
      accionSiguiente: 'continuar'
    } as jest.Mocked<ValidacionService>;

    busMock = {
      request: jest.fn()
    } as jest.Mocked<MessageBusService>;

    await TestBed.configureTestingModule({
      imports: [FormsModule, IngresoOtpComponent],
      providers: [
        { provide: ValidarOtpService, useValue: validarOtpServiceMock },
        { provide: ValidacionService, useValue: validacionServiceMock },
        { provide: MessageBusService, useValue: busMock },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(IngresoOtpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe marcar código como inválido cuando OTP es incorrecto', () => {
    const response: ValidarOtpResponse = {
      operacionExitosa: true,
      mensaje: 'Falló',
      errores: [],
      resultado: {
        validacionExitosa: false,
        mensaje: 'Código incorrecto'
      }
    };
    validarOtpServiceMock.ValidarOtp.mockReturnValue(of(response));

    component.digitos = ['1', '2', '3', '4', '5', '6'];
    component.enviarCodigo();

    expect(component.codigoInvalido).toBe(true);
  });

  it('debe avanzar al siguiente paso si OTP es válido', async () => {
    const response: ValidarOtpResponse = {
      operacionExitosa: true,
      mensaje: 'Éxito',
      errores: [],
      resultado: {
        validacionExitosa: true,
        mensaje: 'Código correcto'
      }
    };
    validarOtpServiceMock.ValidarOtp.mockReturnValue(of(response));
    busMock.request.mockResolvedValue({});

    component.digitos = ['1', '2', '3', '4', '5', '6'];
    await component.enviarCodigo();

    expect(component.codigoInvalido).toBe(false);
  });

  it('debe bloquear después de 3 intentos fallidos', () => {
    const response: ValidarOtpResponse = {
      operacionExitosa: true,
      mensaje: 'Falló',
      errores: [],
      resultado: {
        validacionExitosa: false,
        mensaje: 'Código incorrecto'
      }
    };
    validarOtpServiceMock.ValidarOtp.mockReturnValue(of(response));

    component.digitos = ['1', '2', '3', '4', '5', '6'];

    for (let i = 0; i < 3; i++) {
      component.enviarCodigo();
    }

    expect(validacionServiceMock.bloquearIntento).toHaveBeenCalled();
    expect(validacionServiceMock.forzarMostrarModalBloqueo).toHaveBeenCalled();
    expect(validacionServiceMock.setPaso).toHaveBeenCalledWith(1);
  });

  it('mostrarReenviar debe ser true después del contador', (done) => {
    component.contador = 1;
    component.iniciarContador();
    setTimeout(() => {
      expect(component.mostrarReenviar).toBe(true);
      done();
    }, 1100);
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      component.digitos = ['', '', '', '', '', ''];
      component.length = 6;
    });

    it('debe prevenir tecla inválida', () => {
      const event = {
        key: 'a',
        target: document.createElement('input'),
        preventDefault: jest.fn()
      } as unknown as KeyboardEvent;

      component.onKeyDown(event, 0);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('debe permitir teclas permitidas como Tab y flechas', () => {
      const teclasPermitidas = ['Tab', 'ArrowLeft', 'ArrowRight', 'Backspace'];
      for (const tecla of teclasPermitidas) {
        const event = {
          key: tecla,
          target: document.createElement('input'),
          preventDefault: jest.fn()
        } as unknown as KeyboardEvent;

        component.onKeyDown(event, 0);

        expect(event.preventDefault).not.toHaveBeenCalled();
      }
    });

    it('debe aceptar número y mover el foco al siguiente input', () => {
      const nextInput = document.createElement('input');
      const spy = jest.spyOn(nextInput, 'focus');
      const input = document.createElement('input');
      Object.defineProperty(input, 'nextElementSibling', {
        configurable: true,
        get: () => nextInput
      });

      const event = {
        key: '3',
        target: input,
        preventDefault: jest.fn()
      } as unknown as KeyboardEvent;

      component.onKeyDown(event, 0);

      expect(component.digitos[0]).toBe('3');
      expect(spy).toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('no debe hacer focus si no hay siguiente input', () => {
      const input = document.createElement('input');

      const event = {
        key: '4',
        target: input,
        preventDefault: jest.fn()
      } as unknown as KeyboardEvent;

      component.onKeyDown(event, 5);

      expect(component.digitos[5]).toBe('4');
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('debe borrar y mover el foco al input anterior con Backspace', () => {
      const input = document.createElement('input');
      const prevInput = document.createElement('input');
      const spy = jest.spyOn(prevInput, 'focus');

      Object.defineProperty(input, 'previousElementSibling', {
        configurable: true,
        get: () => prevInput
      });

      component.digitos[1] = '7';

      const event = {
        key: 'Backspace',
        target: input,
        preventDefault: jest.fn()
      } as unknown as KeyboardEvent;

      component.onKeyDown(event, 1);

      expect(component.digitos[1]).toBe('');
      expect(spy).toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('debe mover el foco atrás si input estaba vacío', () => {
      const input = document.createElement('input');
      const prevInput = document.createElement('input');
      const spy = jest.spyOn(prevInput, 'focus');

      Object.defineProperty(input, 'previousElementSibling', {
        configurable: true,
        get: () => prevInput
      });

      component.digitos[1] = '';

      const event = {
        key: 'Backspace',
        target: input,
        preventDefault: jest.fn()
      } as unknown as KeyboardEvent;

      component.onKeyDown(event, 1);

      expect(spy).toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('no debe mover foco atrás si es el primer input', () => {
      const input = document.createElement('input');

      const event = {
        key: 'Backspace',
        target: input,
        preventDefault: jest.fn()
      } as unknown as KeyboardEvent;

      component.digitos[0] = '';

      component.onKeyDown(event, 0);

      expect(event.preventDefault).toHaveBeenCalled();
    });
  });
});