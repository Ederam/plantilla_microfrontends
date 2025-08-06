import { ValidacionService } from './validacion.service';
import { GenerarOtpService } from '../services/generar-otp';
import { of, throwError } from 'rxjs';
import * as ngCore from '@angular/core';
import * as CryptoJS from 'crypto-js';

const generarOtpMock = {
  GenerarOtp: jest.fn(),
} as unknown as GenerarOtpService;

describe('ValidacionService', () => {
  let service: ValidacionService;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Object.getPrototypeOf(window.localStorage), 'getItem');
    jest.spyOn(Object.getPrototypeOf(window.localStorage), 'setItem');
    jest.spyOn(Object.getPrototypeOf(window.localStorage), 'removeItem');

    jest.spyOn(ngCore, 'inject').mockReturnValue(generarOtpMock);

    service = new ValidacionService();

    service.setNumeroGuia('12345', 'abcd');
    service.setActor(1);
    service.setMedio(2);
  });

  describe('setNumeroGuia', () => {
    it('debería establecer numeroGuia y guid', () => {
      service.setNumeroGuia('98765', 'xyz');
      expect(service.numeroGuia).toBe('98765');
      expect(service.guid).toBe('xyz');
    });
  });

  describe('setActor', () => {
    it('debería establecer actorSeleccionado', () => {
      service.setActor(2);
      expect(service.actorSeleccionado).toBe(2);
    });
  });

  describe('setMedio', () => {
    it('debería establecer medioSeleccionado', () => {
      service.setMedio(1);
      expect(service.medioSeleccionado).toBe(1);
    });
  });

  describe('setDatosContacto', () => {
    it('debería establecer los datos de contacto', () => {
      const datos = { correo: 'test@mail.com', celular: '3001234567' };
      service.setDatosContacto(datos);
      expect(service.datosContacto).toEqual(datos);
    });
  });

  describe('getPaso', () => {
    it('debería retornar el paso actual', () => {
      service.setPaso(3);
      expect(service.getPaso()).toBe(3);
    });
  });

  describe('cerrarBloqueoModal', () => {
    it('debería cambiar modalBloqueoCerrado a true', () => {
      expect(service.modalBloqueoCerrado).toBe(false);
      service.cerrarBloqueoModal();
      expect(service.modalBloqueoCerrado).toBe(true);
    });
  });
  describe('setNumeroGuia', () => {
    it('debería establecer numeroGuia y guid', () => {
      service.setNumeroGuia('98765', 'xyz');
      expect(service.numeroGuia).toBe('98765');
      expect(service.guid).toBe('xyz');
    });
  });

  describe('setActor', () => {
    it('debería establecer actorSeleccionado', () => {
      service.setActor(2);
      expect(service.actorSeleccionado).toBe(2);
    });
  });

  describe('setMedio', () => {
    it('debería establecer medioSeleccionado', () => {
      service.setMedio(1);
      expect(service.medioSeleccionado).toBe(1);
    });
  });

  describe('setDatosContacto', () => {
    it('debería establecer los datos de contacto', () => {
      const datos = { correo: 'test@mail.com', celular: '3001234567' };
      service.setDatosContacto(datos);
      expect(service.datosContacto).toEqual(datos);
    });
  });

  describe('getPaso', () => {
    it('debería retornar el paso actual', () => {
      service.setPaso(3);
      expect(service.getPaso()).toBe(3);
    });
  });

  describe('cerrarBloqueoModal', () => {
    it('debería cambiar modalBloqueoCerrado a true', () => {
      expect(service.modalBloqueoCerrado).toBe(false);
      service.cerrarBloqueoModal();
      expect(service.modalBloqueoCerrado).toBe(true);
    });
  });

  describe('debeMostrarModalBloqueo', () => {
    it('debería retornar false y capturar el error en el catch', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation();
      const key = `bloqueo_12345_abcd_1`;
      localStorage.setItem(key, 'data-corrupta');
      const result = service.debeMostrarModalBloqueo(1);
      expect(result).toBe(false);
      expect(errorSpy).toHaveBeenCalledWith(
        'Error verificando modal bloqueo',
        expect.any(Error)
      );
    });
  });

  describe('debeMostrarModalBloqueo', () => {
    it('debería retornar false y capturar el error en el catch', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation();
      const key = `bloqueo_12345_abcd_1`;
      localStorage.setItem(key, 'data-corrupta');
      const result = service.debeMostrarModalBloqueo(1);
      expect(result).toBe(false);
      expect(errorSpy).toHaveBeenCalledWith(
        'Error verificando modal bloqueo',
        expect.any(Error)
      );
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('bloquearIntento y estaBloqueado', () => {
    it('debería bloquear y luego detectar que está bloqueado', () => {
      service.bloquearIntento();
      expect(localStorage.setItem).toHaveBeenCalled();

      const bloqueado = service.estaBloqueado();
      expect(bloqueado).toBe(true);
    });

    it('debería no estar bloqueado si ha pasado el tiempo', () => {
      service.bloquearIntento();
      const key = `bloqueo_12345_abcd_1`;
      const data = JSON.parse(localStorage.getItem(key)!);
      const original = +CryptoJS.AES.decrypt(
        data.encriptado,
        'MF_ValidacionID'
      ).toString(CryptoJS.enc.Utf8);
      const vencido = original - 11 * 60 * 1000;
      const vencidoEnc = CryptoJS.AES.encrypt(
        vencido.toString(),
        'MF_ValidacionID'
      ).toString();
      const firma = CryptoJS.SHA256(vencidoEnc + 'MF_ValidacionID').toString();
      localStorage.setItem(
        key,
        JSON.stringify({ encriptado: vencidoEnc, firma })
      );

      expect(service.estaBloqueado()).toBe(false);
    });
  });

  describe('generarYEnviarOtp', () => {
    it('debería llamar al servicio si hay datos válidos', () => {
      (generarOtpMock.GenerarOtp as jest.Mock).mockReturnValue(of({}));
      service.generarYEnviarOtp();
      expect(generarOtpMock.GenerarOtp).toHaveBeenCalledWith(
        'abcd',
        '12345',
        1,
        2
      );
    });

    it('debería lanzar error si falta actor', () => {
      service.actorSeleccionado = undefined!;
      expect(() => service.generarYEnviarOtp()).toThrow('Actor no definido');
    });

    it('debería lanzar error si falta medio', () => {
      service.medioSeleccionado = undefined!;
      expect(() => service.generarYEnviarOtp()).toThrow('Medio no definido');
    });

    it('debería loguear error si el servicio falla', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation();
      (generarOtpMock.GenerarOtp as jest.Mock).mockReturnValue(
        throwError(() => new Error('fail'))
      );
      service.generarYEnviarOtp();
      expect(errorSpy).toHaveBeenCalledWith(
        'Error generando OTP:',
        expect.any(Error)
      );
    });
  });

  describe('tiempoRestante', () => {
    it('debería retornar tiempo restante en segundos', () => {
      service.bloquearIntento();
      const segundos = service.tiempoRestante();
      expect(segundos).toBeGreaterThan(0);
    });

    it('debería retornar 0 si no hay item', () => {
      localStorage.getItem = jest.fn(() => null);
      expect(service.tiempoRestante()).toBe(0);
    });
  });

  describe('debeMostrarModalBloqueo', () => {
    it('debería retornar true si hay firma válida y tiempo activo', () => {
      service.bloquearIntento();
      const result = service.debeMostrarModalBloqueo(1);
      expect(result).toBe(true);
    });

    it('debería retornar false si la firma fue alterada', () => {
      service.bloquearIntento();
      const key = `bloqueo_12345_abcd_1`;
      const data = JSON.parse(localStorage.getItem(key)!);
      localStorage.setItem(key, JSON.stringify({ ...data, firma: 'alterada' }));
      const result = service.debeMostrarModalBloqueo(1);
      expect(result).toBe(false);
    });
  });

  describe('verificarModalBloqueo', () => {
    it('debería retornar false si getItem lanza error', () => {
      const error = new Error('Simulado');
      jest.spyOn(localStorage, 'getItem').mockImplementation(() => {
        throw error;
      });
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = service.verificarModalBloqueo();
      expect(result).toBe(false);
      expect(spy).toHaveBeenCalledWith(
        'Error verificando modal bloqueo',
        error
      );
    });

    it('debería retornar true si localStorage dice "true"', () => {
      jest.spyOn(localStorage, 'getItem').mockReturnValue('true');
      expect(service.verificarModalBloqueo()).toBe(true);
    });

    it('debería retornar false si localStorage dice otra cosa', () => {
      jest.spyOn(localStorage, 'getItem').mockReturnValue('false');
      expect(service.verificarModalBloqueo()).toBe(false);
    });
  });

  describe('pasoActual$', () => {
    it('debería emitir el paso actual correctamente', (done) => {
      service.setPaso(2);
      service.pasoActualObs().subscribe((paso) => {
        expect(paso).toBe(2);
        done();
      });
    });
  });

  describe('getPaso', () => {
    it('debería retornar el valor actual del paso', () => {
      service.setPaso(3);
      expect(service.getPaso()).toBe(3);
    });
  });

  describe('setDatosContacto', () => {
    it('debería establecer los datos correctamente', () => {
      service.setDatosContacto({ correo: 'a@a.com', celular: '123' });
      expect(service.datosContacto).toEqual({
        correo: 'a@a.com',
        celular: '123',
      });
    });
  });

  describe('forzarMostrarModalBloqueo', () => {
    it('debería establecer modalBloqueoCerrado en false', () => {
      service.forzarMostrarModalBloqueo();
      expect(service.modalBloqueoCerrado).toBe(false);
    });
  });

  describe('cerrarBloqueoModal', () => {
    it('debería establecer modalBloqueoCerrado en true', () => {
      service.cerrarBloqueoModal();
      expect(service.modalBloqueoCerrado).toBe(true);
    });
  });

  describe('get bloqueado (getter)', () => {
    it('debería retornar true si está bloqueado y modal no cerrado', () => {
      service.modalBloqueoCerrado = false;
      jest.spyOn(service, 'estaBloqueado').mockReturnValue(true);
      expect(service.bloqueado).toBe(true);
    });

    it('debería retornar false si no está bloqueado', () => {
      service.modalBloqueoCerrado = false;
      jest.spyOn(service, 'estaBloqueado').mockReturnValue(false);
      expect(service.bloqueado).toBe(false);
    });

    it('debería retornar false si modal ya fue cerrado', () => {
      service.modalBloqueoCerrado = true;
      jest.spyOn(service, 'estaBloqueado').mockReturnValue(true);
      expect(service.bloqueado).toBe(false);
    });
  });
});
