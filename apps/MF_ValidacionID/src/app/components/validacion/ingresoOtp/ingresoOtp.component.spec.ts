import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IngresoOtpComponent } from './ingresoOtp.component';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { ValidacionService } from '../validacion.service';
import { ValidarOtpService } from '../../services/validar-otp';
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
    } as any;

    validacionServiceMock = {
      bloquearIntento: jest.fn(),
      forzarMostrarModalBloqueo: jest.fn(),
      setPaso: jest.fn(),
      guid: 'mock-guid',
      numeroGuia: '123456',
      actorSeleccionado: 1,
      medioSeleccionado: 1,
      accionSiguiente: 'continuar'
    } as any;

    busMock = {
      request: jest.fn()
    } as any;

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
    }, 1100); // esperar un poco más de 1 segundo
  });
});
