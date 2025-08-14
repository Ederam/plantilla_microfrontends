import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import * as CryptoJS from 'crypto-js';
import { ValidacionService } from './validacion.service';
import { GenerarOtpService } from '../services/generar-otp.service';
import { AppConfigService } from '../services/app.config.service';
import { environment } from '../../../environments/environment.development';

describe('ValidacionService', () => {
  let service: ValidacionService;
  let generarOtpServiceMock: jest.Mocked<GenerarOtpService>;
  let localStorageMock: Storage;

  beforeEach(() => {
    generarOtpServiceMock = {
      GenerarOtp: jest.fn()
    } as any;

    // Mock localStorage
    const store: Record<string, string> = {};
    localStorageMock = {
      getItem: jest.fn((key) => store[key] || null),
      setItem: jest.fn((key, value) => {
        store[key] = value;
      }),
      removeItem: jest.fn((key) => {
        delete store[key];
      }),
      clear: jest.fn()
    } as any;

    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock
    });

    TestBed.configureTestingModule({
      providers: [
        ValidacionService,
        { provide: GenerarOtpService, useValue: generarOtpServiceMock },
        { provide: AppConfigService, useValue: {} }
      ]
    });

    service = TestBed.inject(ValidacionService);
    service.setNumeroGuia('123', 'abc');
  });

  it('should set numeroGuia and guid', () => {
    service.setNumeroGuia('456', 'def');
    expect(service.numeroGuia).toBe('456');
    expect(service.guid).toBe('def');
  });

  it('should set actor and medio', () => {
    service.setActor(1);
    service.setMedio(2);
    expect(service.actorSeleccionado).toBe(1);
    expect(service.medioSeleccionado).toBe(2);
  });

  it('should set datosContacto', () => {
    service.setDatosContacto({ correo: 'test@mail.com' });
    expect(service.datosContacto.correo).toBe('test@mail.com');
  });

  it('should close and force modal', () => {
    service.cerrarBloqueoModal();
    expect(service.modalBloqueoCerrado).toBe(true);
    service.forzarMostrarModalBloqueo();
    expect(service.modalBloqueoCerrado).toBe(false);
  });

  it('should set and get paso', () => {
    service.setPaso(3);
    expect(service.getPaso()).toBe(3);
  });

  it('pasoActualObs should emit values', (done) => {
    service.pasoActualObs().subscribe(val => {
      if (val === 5) {
        expect(val).toBe(5);
        done();
      }
    });
    service.setPaso(5);
  });

  describe('bloqueo / desbloqueo', () => {
    const secreto = environment.UrlMicroServicioValidacion;

    function generarStorageValido(futuroMs: number) {
      const key = `bloqueo_${service.numeroGuia}_${service.guid}_${service.actorSeleccionado}`;
      const desbloqueoEn = (Date.now() + futuroMs).toString();
      const encriptado = CryptoJS.AES.encrypt(desbloqueoEn, secreto).toString();
      const firma = CryptoJS.SHA256(encriptado + secreto).toString();
      (localStorageMock.setItem as jest.Mock).mock.calls = [];
      localStorageMock.setItem(key, JSON.stringify({ encriptado, firma }));
      return key;
    }

    beforeEach(() => {
      service.setActor(9);
    });

    it('debeMostrarModalBloqueo retorna false si no hay item', () => {
      expect(service.debeMostrarModalBloqueo(9)).toBe(false);
    });

    it('debeMostrarModalBloqueo retorna false si firma inválida', () => {
      const key = `bloqueo_${service.numeroGuia}_${service.guid}_9`;
      localStorageMock.setItem(key, JSON.stringify({ encriptado: 'x', firma: 'y' }));
      expect(service.debeMostrarModalBloqueo(9)).toBe(false);
    });

    it('debeMostrarModalBloqueo retorna true si aún bloqueado', () => {
      const key = generarStorageValido(5000);
      expect(service.debeMostrarModalBloqueo(9)).toBe(true);
    });

    it('debeMostrarModalBloqueo retorna false si error en parseo', () => {
      const key = `bloqueo_${service.numeroGuia}_${service.guid}_9`;
      localStorageMock.setItem(key, 'no-json');
      expect(service.debeMostrarModalBloqueo(9)).toBe(false);
    });

    it('bloquearIntento guarda en storage', () => {
      service.bloquearIntento();
      const key = `bloqueo_${service.numeroGuia}_${service.guid}_9`;
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        key,
        expect.any(String)
      );
    });

    it('estaBloqueado retorna false si no hay item', () => {
      expect(service.estaBloqueado()).toBe(false);
    });

    it('estaBloqueado retorna false si firma inválida', () => {
      const key = `bloqueo_${service.numeroGuia}_${service.guid}_9`;
      localStorageMock.setItem(key, JSON.stringify({ encriptado: 'x', firma: 'y' }));
      expect(service.estaBloqueado()).toBe(false);
    });

    it('estaBloqueado retorna false si ya pasó tiempo', () => {
      const key = generarStorageValido(-1000);
      expect(service.estaBloqueado()).toBe(false);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(key);
    });

    it('estaBloqueado retorna true si sigue bloqueado', () => {
      generarStorageValido(10000);
      expect(service.estaBloqueado()).toBe(true);
    });

    it('estaBloqueado retorna false si error en parseo', () => {
      const key = `bloqueo_${service.numeroGuia}_${service.guid}_9`;
      localStorageMock.setItem(key, 'invalid-json');
      expect(service.estaBloqueado()).toBe(false);
    });

    it('tiempoRestante retorna 0 si no hay item', () => {
      expect(service.tiempoRestante()).toBe(0);
    });

    it('tiempoRestante retorna 0 si firma inválida', () => {
      const key = `bloqueo_${service.numeroGuia}_${service.guid}_9`;
      localStorageMock.setItem(key, JSON.stringify({ encriptado: 'x', firma: 'y' }));
      expect(service.tiempoRestante()).toBe(0);
    });

    it('tiempoRestante retorna segundos restantes', () => {
      generarStorageValido(4000);
      expect(service.tiempoRestante()).toBeGreaterThan(0);
    });

    it('tiempoRestante retorna 0 si error en parseo', () => {
      const key = `bloqueo_${service.numeroGuia}_${service.guid}_9`;
      localStorageMock.setItem(key, 'invalid-json');
      expect(service.tiempoRestante()).toBe(0);
    });
  });

  describe('generarYEnviarOtp', () => {
    it('lanza error si actor no definido', () => {
      service.setActor(undefined as any);
      service.setMedio(1);
      expect(() => service.generarYEnviarOtp()).toThrow('Actor no definido');
    });

    it('lanza error si medio no definido', () => {
      service.setActor(1);
      service.setMedio(undefined as any);
      expect(() => service.generarYEnviarOtp()).toThrow('Medio no definido');
    });

    it('llama a GenerarOtp y next del subscribe', () => {
      service.setActor(1);
      service.setMedio(2);
      generarOtpServiceMock.GenerarOtp.mockReturnValue(of('ok'));
      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {
        // intentionally empty
      });
      service.generarYEnviarOtp();
      expect(generarOtpServiceMock.GenerarOtp).toHaveBeenCalled();
      expect(logSpy).toHaveBeenCalledWith('Next called');
    });

    it('maneja error en subscribe', () => {
      service.setActor(1);
      service.setMedio(2);
      generarOtpServiceMock.GenerarOtp.mockReturnValue(throwError(() => 'fail'));
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {
        // mock implementation
      });
      service.generarYEnviarOtp();
      expect(errorSpy).toHaveBeenCalledWith('Error generando OTP:', 'fail');
    });
  });

  it('getStorage retorna null si localStorage falla', () => {
    const temp = Object.getOwnPropertyDescriptor(window, 'localStorage')!;
    Object.defineProperty(window, 'localStorage', {
      get: () => { throw new Error('fail'); }
    });
    expect((service as any).getStorage()).toBeNull();
    Object.defineProperty(window, 'localStorage', temp);
  });
});
