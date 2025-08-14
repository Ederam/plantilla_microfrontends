import { AppConfigService } from './app.config.service';

describe('AppConfigService', () => {
  let originalWindow: any;

  beforeEach(() => {
    // Guardamos el estado original para no dañar otros tests
    originalWindow = { ...window };
    (window as any).MFE_VALIDACION_CONFIG = undefined;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    // Restauramos window
    Object.assign(window, originalWindow);
  });

  it('debe inicializar config desde window.MFE_VALIDACION_CONFIG', () => {
    (window as any).MFE_VALIDACION_CONFIG = { secretoValidacion: 'abc123' };
    const service = new AppConfigService();

    expect(service.secretoValidacion).toBe('abc123');
    expect(service.estaConfigCargada).toBe(true);
  });

  it('debe inicializar config como vacío si no hay MFE_VALIDACION_CONFIG', () => {
    const service = new AppConfigService();

    expect(service.secretoValidacion).toBe('');
    expect(service.estaConfigCargada).toBe(false);
  });

  it('debe actualizar config cuando se dispare el evento "config-lista"', () => {
    const service = new AppConfigService();

    // Inicialmente vacío
    expect(service.secretoValidacion).toBe('');

    const newConfig = { secretoValidacion: 'nuevoSecreto' };
    const event = new CustomEvent('config-lista', { detail: newConfig });
    document.dispatchEvent(event);

    expect(service.secretoValidacion).toBe('nuevoSecreto');
    expect(service.estaConfigCargada).toBe(true);
  });

  it('debe retornar "" si config no tiene secretoValidacion', () => {
    (window as any).MFE_VALIDACION_CONFIG = { otraProp: 'valor' };
    const service = new AppConfigService();

    expect(service.secretoValidacion).toBe('');
    expect(service.estaConfigCargada).toBe(false);
  });
});
