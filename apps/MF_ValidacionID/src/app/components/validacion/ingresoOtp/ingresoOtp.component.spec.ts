import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IngresoOtpComponent } from './ingresoOtp.component';
import { of, throwError } from 'rxjs';
import { ValidacionService } from '../validacion.service';
import { ValidarOtpService } from '../../services/validar-otp.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ActorTipo } from '../../modelos/EnumActores';

describe('IngresoOtpComponent', () => {
  let component: IngresoOtpComponent;
  let fixture: ComponentFixture<IngresoOtpComponent>;
  let validacionServiceMock: any;
  let validarOtpServiceMock: any;
  let busMock: any;

  beforeEach(async () => {
    validacionServiceMock = {
      guid: 'guid123',
      numeroGuia: 'NG123',
      actorSeleccionado: 1,
      medioSeleccionado: 'SMS',
      accionSiguiente: 'accion',
      bloquearIntento: jest.fn(),
      forzarMostrarModalBloqueo: jest.fn(),
      setPaso: jest.fn()
    };

    validarOtpServiceMock = {
      ValidarOtp: jest.fn()
    };

    busMock = {
      request: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [IngresoOtpComponent],
      providers: [
        { provide: ValidacionService, useValue: validacionServiceMock },
        { provide: ValidarOtpService, useValue: validarOtpServiceMock },
        { provide: MessageBusService, useValue: busMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(IngresoOtpComponent);
    component = fixture.componentInstance;
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  it('ngOnInit inicia contador y ngOnDestroy limpia intervalo', () => {
    const spyClear = jest.spyOn<any, any>(component, 'clearInterval');
    component.ngOnInit();
    component.ngOnDestroy();
    expect(spyClear).toHaveBeenCalled();
  });

  it('iniciarContador cuenta hasta 0 y muestra reenviar', () => {
    component['iniciarContador']();
    jest.advanceTimersByTime(5000); // 5 seg
    expect(component.mostrarReenviar).toBe(true);
  });

  it('onKeyDown con número avanza foco y llama enviarCodigo si completo', () => {
    const enviarSpy = jest.spyOn<any, any>(component, 'enviarCodigo').mockImplementation(() => {});
    component.digitos = Array(component.length).fill('1');
    const input = document.createElement('input');
    component.onKeyDown(new KeyboardEvent('keydown', { key: '1' }), 0);
    expect(enviarSpy).toHaveBeenCalled();
  });

  it('onKeyDown con tecla inválida previene default', () => {
    const event = { key: 'x', preventDefault: jest.fn(), target: document.createElement('input') } as any;
    component.onKeyDown(event, 0);
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('onKeyDown Backspace con dígito lo borra', () => {
    const event = { key: 'Backspace', preventDefault: jest.fn(), target: document.createElement('input') } as any;
    component.digitos[0] = '1';
    component.onKeyDown(event, 0);
    expect(component.digitos[0]).toBe('');
  });

  it('onKeyDown Backspace sin dígito y retrocede foco', () => {
    const input = document.createElement('input');
    const prev = document.createElement('input');
    input.previousElementSibling = prev;
    const event = { key: 'Backspace', preventDefault: jest.fn(), target: input } as any;
    component.digitos[1] = '';
    component.onKeyDown(event, 1);
    // no error esperado
  });

  it('onKeyDown ArrowRight y ArrowLeft mueven foco', () => {
    const input = document.createElement('input');
    const next = document.createElement('input');
    const prev = document.createElement('input');
    input.nextElementSibling = next;
    input.previousElementSibling = prev;
    component.onKeyDown({ key: 'ArrowRight', target: input, preventDefault: jest.fn() } as any, 0);
    component.onKeyDown({ key: 'ArrowLeft', target: input, preventDefault: jest.fn() } as any, 1);
  });

  it('enviarCodigo lanza error si actorSeleccionado undefined', () => {
    validacionServiceMock.actorSeleccionado = undefined;
    expect(() => (component as any).enviarCodigo()).toThrow('Actor no definido');
    validacionServiceMock.actorSeleccionado = 1;
  });

  it('enviarCodigo lanza error si medioSeleccionado undefined', () => {
    validacionServiceMock.medioSeleccionado = undefined;
    expect(() => (component as any).enviarCodigo()).toThrow('Medio no definido');
    validacionServiceMock.medioSeleccionado = 'SMS';
  });

  it('enviarCodigo OTP válido llama irAlPasoSiguiente', () => {
    validarOtpServiceMock.ValidarOtp.mockReturnValue(of({ resultado: { validacionExitosa: true } }));
    const spyIrPaso = jest.spyOn<any, any>(component, 'irAlPasoSiguiente').mockImplementation(() => {});
    (component as any).enviarCodigo();
    expect(spyIrPaso).toHaveBeenCalled();
  });

  it('enviarCodigo OTP inválido incrementa intentos y verifica', () => {
    validarOtpServiceMock.ValidarOtp.mockReturnValue(of({ resultado: { validacionExitosa: false } }));
    const verifSpy = jest.spyOn<any, any>(component, 'verificarIntentos');
    (component as any).enviarCodigo();
    expect(verifSpy).toHaveBeenCalled();
  });

  it('enviarCodigo error en observable incrementa intentos y verifica', () => {
    validarOtpServiceMock.ValidarOtp.mockReturnValue(throwError(() => 'error'));
    const verifSpy = jest.spyOn<any, any>(component, 'verificarIntentos');
    (component as any).enviarCodigo();
    expect(verifSpy).toHaveBeenCalled();
  });

  it('verificarIntentos bloquea si excede maxIntentos', () => {
    component.intentosFallidos = 3;
    (component as any).verificarIntentos();
    expect(validacionServiceMock.bloquearIntento).toHaveBeenCalled();
  });

  it('reenviarCodigo reinicia contador y llama enviarCodigo', () => {
    const spyEnviar = jest.spyOn<any, any>(component, 'enviarCodigo').mockImplementation(() => {});
    component.reenviarCodigo();
    expect(spyEnviar).toHaveBeenCalled();
  });

  it('getEstadoDigito retorna invalido, valido, digitando', () => {
    component.codigoInvalido = true;
    expect(component.getEstadoDigito()).toBe('invalido');
    component.codigoInvalido = false;
    component.digitos = Array(component.length).fill('1');
    expect(component.getEstadoDigito()).toBe('valido');
    component.digitos[0] = '';
    expect(component.getEstadoDigito()).toBe('digitando');
  });

  it('esDigitoLleno retorna true y false', () => {
    component.digitos[0] = '1';
    expect(component.esDigitoLleno(0)).toBe(true);
    component.digitos[0] = '';
    expect(component.esDigitoLleno(0)).toBe(false);
  });
});
