// 📄 entrega-fallida.service.spec.ts
import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { EntregaFallidaService } from './entrega-fallida.service';

describe('EntregaFallidaService (Jest)', () => {
  let service: EntregaFallidaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });

    service = TestBed.inject(EntregaFallidaService);
    httpMock = TestBed.inject(HttpTestingController);

    // Forzar base URL conocida para las pruebas
    (service as any).baseUrlImagenes = 'http://api.test';

    // Silenciar logs de consola en pruebas
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    httpMock.verify();
    jest.restoreAllMocks();
  });

  it('debe instanciarse', () => {
    expect(service).toBeTruthy();
  });

  it('obtenerDetalle: debe llamar a la URL correcta y mapear la respuesta', (done) => {
    const guia = '700012166938';
    const apiUrl = `http://api.test/entrega-fallida/${guia}`;

    // Mock de formateo de fecha/hora para evitar dependencias del entorno
    const dateStrSpy = jest
      .spyOn(Date.prototype, 'toLocaleDateString')
      .mockReturnValue('11/08/2025');
    const timeStrSpy = jest
      .spyOn(Date.prototype, 'toLocaleTimeString')
      .mockReturnValue('10:15 a. m.');

    const apiResponse: any = {
      operacionExitosa: true,
      mensaje: 'OK',
      resultado: {
        vodFechaGrabacion: '2025-08-11T15:15:00.000Z',
        destino: 'Bogotá',
        vodDescripcionTipoEvidenciaDevolucion: 'No quiso recibir',
        arvRutaArchivo: '\\\\Servidor\\Carpeta\\imagen.png',
        origen: 'Medellín',
        fechaEstimadaEntrega: '2025-08-12',
        fechaCreacionGuia: '2025-08-10',
      },
    };

    service.obtenerDetalle(guia).subscribe((detalle) => {
      expect(detalle).toEqual({
        guia,
        destino: 'Bogotá',
        motivo: 'No quiso recibir',
        fechaIntento: '11/08/2025',
        hora: '10:15 a. m.',
        evidenciaUrl: '', // el servicio actual la deja vacía
        origen: 'Medellín',
        fechaEstimada: '2025-08-12',
        fechaCreacion: '2025-08-10',
      });

      // Restaurar spies de fecha/hora
      dateStrSpy.mockRestore();
      timeStrSpy.mockRestore();
      done();
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(apiResponse);
  });

  it('obtenerDetalle: debe lanzar error si operacionExitosa es false', (done) => {
    const guia = '700';
    const apiUrl = `http://api.test/entrega-fallida/${guia}`;

    const apiResponse: any = {
      operacionExitosa: false,
      mensaje: 'Fallo',
      resultado: null,
    };

    service.obtenerDetalle(guia).subscribe({
      next: () => fail('No debería emitir next cuando hay error'),
      error: (err) => {
        expect(err).toBeInstanceOf(Error);
        expect((err as Error).message).toBe('Fallo');
        done();
      },
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(apiResponse);
  });

  it('obtenerDetalle: debe lanzar error si no viene resultado', (done) => {
    const guia = '701';
    const apiUrl = `http://api.test/entrega-fallida/${guia}`;

    const apiResponse: any = {
      operacionExitosa: true,
      mensaje: 'OK',
      resultado: null,
    };

    service.obtenerDetalle(guia).subscribe({
      next: () => fail('No debería emitir next cuando resultado es null'),
      error: (err) => {
        expect(err).toBeInstanceOf(Error);
        expect((err as Error).message).toBe('No se pudo obtener el detalle');
        done();
      },
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(apiResponse);
  });

  it('getImagen: debe solicitar Blob con la URL correcta', () => {
    const guia = '700012166938';
    const expectedUrl = `http://api.test/Imagenes/ObtenerImagen?numeroGuia=${guia}`;

    service.getImagen(guia).subscribe();

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');
    req.flush(new Blob(['x'], { type: 'image/png' }));
  });

  it('getImagen_Old: debe construir la URL antigua y pedir Blob', () => {
    const guia = '123';
    const base = `http://api.test/entrega-fallida/${guia}`;
    const expectedUrl = `${base}=${guia}`;

    service.getImagen_Old(guia).subscribe();

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');
    req.flush(new Blob(['x'], { type: 'image/png' }));
  });

  it('convertirRutaCompartida (privado): debe transformar ruta UNC a URL http', () => {
    const fn = (service as any).convertirRutaCompartida as (r: string) => string;
    const entrada = '\\\\Servidor\\Carpeta\\archivo.png';
    const salida = fn(entrada);
    expect(salida).toBe('https://mi-servidor/Servidor/Carpeta/archivo.png');
  });
});
