import { TestBed } from '@angular/core/testing';
import { ValidacionService } from './validacion.service';
import { GenerarOtpService } from '../services/generar-otp.service';
import { of, throwError } from 'rxjs';
import * as CryptoJS from 'crypto-js';

jest.mock('../services/generar-otp.service');

describe('ValidacionService', () => {
  let service: ValidacionService;
  let generarOtpService: jest.Mocked<GenerarOtpService>;

  const secreto = 'MF_ValidacionID';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ValidacionService, GenerarOtpService],
    });
    service = TestBed.inject(ValidacionService);
    generarOtpService = TestBed.inject(GenerarOtpService) as jest.Mocked<GenerarOtpService>;

    localStorage.clear();
  });

  it('debe establecer numero de guía y guid', () => {
    service.setNumeroGuia('123', 'abc');
    expect(service.numeroGuia).toBe('123');
    expect(service.guid).toBe('abc');
  });

  it('debe establecer actor', () => {
    service.setActor(1);
    expect(service.actorSeleccionado).toBe(1);
  });

  it('debe establecer medio', () => {
    service.setMedio(2);
    expect(service.medioSeleccionado).toBe(2);
  });

  it('debe cerrar modal', () => {
    service.cerrarBloqueoModal();
    expect(service.modalBloqueoCerrado).toBe(true);
  });

  it('debe establecer paso actual y obtenerlo', () => {
    service.setPaso(3);
    expect(service.getPaso()).toBe(3);
  });

  it('debe devolver observable del paso actual', (done) => {
    service.pasoActualObs().subscribe((paso) => {
      expect(paso).toBe(1);
      done();
    });
  });

  it('debe establecer datos de contacto', () => {
    service.setDatosContacto({ correo: 'a@a.com', celular: '123' });
    expect(service.datosContacto).toEqual({ correo: 'a@a.com', celular: '123' });
  });

  it('debe bloquear intento y validar almacenamiento en localStorage', () => {
    service.setNumeroGuia('123', 'abc');
    service.setActor(1);
    service.bloquearIntento();

    const key = `bloqueo_123_abc_1`;
    const data = JSON.parse(localStorage.getItem(key)!);
    expect(data.encriptado).toBeDefined();
    expect(data.firma).toBeDefined();
  });

  it('debe retornar true en debeMostrarModalBloqueo si bloqueo válido', () => {
    service.setNumeroGuia('123', 'abc');
    const actor = 1;
    const key = `bloqueo_123_abc_${actor}`;
    const desbloqueo = Date.now() + 5000;
    const encriptado = CryptoJS.AES.encrypt(desbloqueo.toString(), secreto).toString();
    const firma = CryptoJS.SHA256(encriptado + secreto).toString();
    localStorage.setItem(key, JSON.stringify({ encriptado, firma }));

    const resultado = service.debeMostrarModalBloqueo(actor);
    expect(resultado).toBe(true);
  });

  it('debe retornar false si no hay firma o fue manipulada en debeMostrarModalBloqueo', () => {
    service.setNumeroGuia('123', 'abc');
    const actor = 1;
    const key = `bloqueo_123_abc_${actor}`;
    localStorage.setItem(key, JSON.stringify({ encriptado: 'x', firma: 'mala' }));
    const resultado = service.debeMostrarModalBloqueo(actor);
    expect(resultado).toBe(false);
  });

  it('debe retornar false si hay error en debeMostrarModalBloqueo', () => {
    service.setNumeroGuia('123', 'abc');
    const actor = 1;
    const key = `bloqueo_123_abc_${actor}`;
    localStorage.setItem(key, '{mal json}');
    const resultado = service.debeMostrarModalBloqueo(actor);
    expect(resultado).toBe(false);
  });

  it('debe retornar true si aun está bloqueado', () => {
    service.setNumeroGuia('123', 'abc');
    service.setActor(1);
    const key = `bloqueo_123_abc_1`;
    const desbloqueo = Date.now() + 5000;
    const encriptado = CryptoJS.AES.encrypt(desbloqueo.toString(), secreto).toString();
    const firma = CryptoJS.SHA256(encriptado + secreto).toString();
    localStorage.setItem(key, JSON.stringify({ encriptado, firma }));

    const resultado = service.estaBloqueado();
    expect(resultado).toBe(true);
  });

  it('debe limpiar bloqueo si ya venció', () => {
    service.setNumeroGuia('123', 'abc');
    service.setActor(1);
    const key = `bloqueo_123_abc_1`;
    const desbloqueo = Date.now() - 5000;
    const encriptado = CryptoJS.AES.encrypt(desbloqueo.toString(), secreto).toString();
    const firma = CryptoJS.SHA256(encriptado + secreto).toString();
    localStorage.setItem(key, JSON.stringify({ encriptado, firma }));

    const resultado = service.estaBloqueado();
    expect(resultado).toBe(false);
    expect(localStorage.getItem(key)).toBeNull();
  });

  it('debe retornar false si hay error en estaBloqueado', () => {
    service.setNumeroGuia('123', 'abc');
    service.setActor(1);
    const key = `bloqueo_123_abc_1`;
    localStorage.setItem(key, '{error json}');
    expect(service.estaBloqueado()).toBe(false);
  });

  it('debe lanzar error si falta actor o medio en generarYEnviarOtp', () => {
    service.setNumeroGuia('1', '2');
    expect(() => service.generarYEnviarOtp()).toThrow();
  });

  it('debe llamar a GenerarOtp si todos los datos están definidos', () => {
    generarOtpService.GenerarOtp.mockReturnValue(of({}));
    service.setNumeroGuia('1', '2');
    service.setActor(3);
    service.setMedio(4);
    service.generarYEnviarOtp();
    expect(generarOtpService.GenerarOtp).toHaveBeenCalledWith('2', '1', 3, 4);
  });

  it('debe capturar error al fallar GenerarOtp', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    generarOtpService.GenerarOtp.mockReturnValue(throwError(() => new Error('fail')));
    service.setNumeroGuia('1', '2');
    service.setActor(3);
    service.setMedio(4);
    service.generarYEnviarOtp();
    expect(spy).toHaveBeenCalledWith('Error generando OTP:', expect.any(Error));
    spy.mockRestore();
  });

  it('debe calcular tiempo restante de desbloqueo', () => {
    service.setNumeroGuia('123', 'abc');
    service.setActor(1);
    const key = `bloqueo_123_abc_1`;
    const futuro = Date.now() + 3000;
    const encriptado = CryptoJS.AES.encrypt(futuro.toString(), secreto).toString();
    const firma = CryptoJS.SHA256(encriptado + secreto).toString();
    localStorage.setItem(key, JSON.stringify({ encriptado, firma }));
    const t = service.tiempoRestante();
    expect(t).toBeGreaterThan(0);
  });

  it('debe retornar 0 si item no está en localStorage en tiempoRestante', () => {
    expect(service.tiempoRestante()).toBe(0);
  });

  it('debe retornar 0 si hay error de parseo en tiempoRestante', () => {
    service.setNumeroGuia('123', 'abc');
    service.setActor(1);
    const key = `bloqueo_123_abc_1`;
    localStorage.setItem(key, 'invalido');
    expect(service.tiempoRestante()).toBe(0);
  });

  it('debe forzar mostrar modal', () => {
    service.forzarMostrarModalBloqueo();
    expect(service.modalBloqueoCerrado).toBe(false);
  });
});
      