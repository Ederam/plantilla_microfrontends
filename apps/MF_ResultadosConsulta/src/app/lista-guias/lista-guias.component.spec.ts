import { ListaGuiasComponent } from './lista-guias.component';
import { of, throwError } from 'rxjs';

describe('ListaGuiasComponent', () => {
  let component: ListaGuiasComponent;
  let mockBus: any;
  let mockServicio: any;
  let mockCdr: any;

  beforeEach(() => {
    mockBus = {
      request: jest.fn(),
    };
    mockServicio = {
      getGuias: jest.fn(),
    };
    mockCdr = {
      detectChanges: jest.fn(),
    };

    component = new ListaGuiasComponent();
    (component as any).bus = mockBus;
    (component as any).servicio = mockServicio;
    component.cdr = mockCdr;
  });

  it('ngOnInit con respuesta válida', async () => {
    mockBus.request
      .mockResolvedValueOnce({ GUID: '123' }) // para ready
      .mockResolvedValueOnce({ ok: true, data: { estadoActual: { nombre: 'entregado' } } }); // tracking
    mockServicio.getGuias.mockReturnValue(of({
      resultado: {
        guias: [{
          numeroGuia: 1,
          preenvio: false,
          estadoGuia: 'entregado',
          fechaCreacion: '2023-01-01',
          descripcionCiudadOrigen: 'bogota',
          departamentoOrigen: 'cundinamarca',
          direccionRemitenteEnm: 'dir1',
          emailRemitenteEnm: 'rem@a.com',
          fechaEstimadaEntrega: '2023-01-02',
          descripcionCiudadDestino: 'medellin',
          departamentoDestino: 'antioquia',
          direccionDestinatarioEnm: 'dir2',
          emailDestinatarioEnm: 'dest@a.com',
        }]
      }
    }));

    await component.ngOnInit();

    expect(component.guias.length).toBe(1);
    expect(mockBus.request).toHaveBeenCalledWith('MF_TrackingGrafico:getEstadoGuia', { numeroGuia: '1' });
  });

  it('ngOnInit con respuesta null', async () => {
    mockBus.request.mockResolvedValueOnce({ GUID: '123' });
    mockServicio.getGuias.mockReturnValue(of(null));

    await component.ngOnInit();

    expect(mockBus.request).toHaveBeenCalledWith('MF_Orquestador:irInicio', {});
  });

  it('emitirGuiaTracking llama a bus.request dos veces', async () => {
    mockBus.request.mockResolvedValue({});
    component.cantGuias = 5;
    await component.emitirGuiaTracking('1', 'estado', true, '2023-01-01', '2023-01-02');
    expect(mockBus.request).toHaveBeenCalledTimes(2);
  });

  it('verPantallaNueva maneja pantalla 1, 2 y default', async () => {
    mockBus.request.mockResolvedValue({});
    await component.verPantallaNueva(1, 'g');
    await component.verPantallaNueva(2, 'g');
    await component.verPantallaNueva(3, 'g');
    expect(mockBus.request).toHaveBeenCalled();
  });

  it('cerrarModal funciona', async () => {
    mockBus.request.mockResolvedValue({});
    await component.cerrarModal();
    expect(mockBus.request).toHaveBeenCalledWith('MF_OrquestadorPrincipal:accionadorMF', { accion: '', data: [] });
  });

  it('seleccionarGuia cubre todos los if', async () => {
    jest.spyOn(component, 'verPantallaNueva').mockImplementation();
    jest.spyOn(component, 'cerrarModal').mockImplementation();
    jest.spyOn(component, 'emitirGuiaTracking').mockImplementation();
    component.guias = [{ numero: '1' }];
    component.seleccionarGuia('1', '1º intento entrega', false, '', '');
    component.seleccionarGuia('1', 'reclamar en oficina', false, '', '');
    component.seleccionarGuia('1', 'devuelto al remitente', false, '', '');
    component.seleccionarGuia('1', 'otro', false, '', '');
    expect(component.emitirGuiaTracking).toHaveBeenCalled();
  });

  it('actualizarEstadoDesdeTracking sin ok', async () => {
    console.warn = jest.fn();
    mockBus.request.mockResolvedValueOnce({ ok: false });
    await (component as any).actualizarEstadoDesdeTracking('1');
    expect(console.warn).toHaveBeenCalled();
  });

  it('actualizarEstadoDesdeTracking con datos', async () => {
    component.guias = [{ numero: '1', estado: '' }];
    mockBus.request.mockResolvedValueOnce({ ok: true, data: { estadoActual: { nombre: 'entregado' } } });
    await (component as any).actualizarEstadoDesdeTracking('1');
    expect(component.guias[0].estado).toBe('entregado');
  });

  it('actualizarEstadoDesdeTracking con error', async () => {
    console.error = jest.fn();
    mockBus.request.mockRejectedValueOnce(new Error('fail'));
    await (component as any).actualizarEstadoDesdeTracking('1');
    expect(console.error).toHaveBeenCalled();
  });

  it('capitalizarPrimeraLetra', () => {
    expect(component.capitalizarPrimeraLetra('hola')).toBe('Hola');
    expect(component.capitalizarPrimeraLetra('')).toBe('');
  });

  it('formatoFecha', () => {
    expect(component.formatoFecha('2023-01-01')).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    expect(component.formatoFecha('')).toBe('');
  });

  it('extraerDepartamento', () => {
    expect(component.extraerDepartamento('ciudad\\departamento')).toBe('departamento');
    expect(component.extraerDepartamento('ciudad')).toBe('');
  });

  it('mapearEstadoAGuardilla cubre todos los casos', () => {
    expect(component.mapearEstadoAGuardilla('entregado')).toMatch(/verde/);
    expect(component.mapearEstadoAGuardilla('devuelto al remitente')).toMatch(/rojo/);
    expect(component.mapearEstadoAGuardilla('1º intento entrega')).toMatch(/ambar/);
    expect(component.mapearEstadoAGuardilla('bodega de destino')).toMatch(/azul/);
    expect(component.mapearEstadoAGuardilla('')).toMatch(/gray/);
    expect(component.mapearEstadoAGuardilla('otro')).toMatch(/gray/);
  });
});
