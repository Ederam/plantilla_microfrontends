// 📄 principal.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Principal } from './principal';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

describe('Principal (smoke)', () => {
  let component: Principal;
  let fixture: ComponentFixture<Principal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Principal],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: { get: () => 'test-guid' } } } }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Principal);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('Principal Integration', () => {
  let component: Principal;
  let fixture: ComponentFixture<Principal>;
  let routerMock: any;
  let locationMock: any;
  let routeMock: any;
  let busMock: any;

  beforeEach(async () => {
    routerMock = { navigate: jest.fn().mockResolvedValue(true) };
    locationMock = { replaceState: jest.fn() };
    routeMock = { snapshot: { queryParamMap: { get: jest.fn().mockReturnValue('test-guid') } } };
    busMock = { handle: jest.fn(), request: jest.fn().mockResolvedValue({}) };

    await TestBed.configureTestingModule({
      imports: [Principal],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: Location, useValue: locationMock },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: MessageBusService, useValue: busMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Principal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('colapsarPanel: toggles flag', () => {
    const init = component.mostrarPanel;
    component.colapsarPanel();
    expect(component.mostrarPanel).toBe(!init);
    component.colapsarPanel();
    expect(component.mostrarPanel).toBe(init);
  });

  it('checkScreenSize / updateFlags', () => {
    Object.defineProperty(window, 'innerWidth', { value: 500, configurable: true });
    (component as any).checkScreenSize();
    expect(component.isMobile).toBe(true);

    Object.defineProperty(window, 'innerWidth', { value: 900, configurable: true });
    (component as any).checkScreenSize();
    expect(component.isMobile).toBe(false);

    Object.defineProperty(window, 'innerWidth', { value: 768, configurable: true });
    component.updateFlags();
    expect(component.isMobile).toBe(true);

    Object.defineProperty(window, 'innerWidth', { value: 769, configurable: true });
    component.updateFlags();
    expect(component.isMobile).toBe(false);
  });

  it('onResize: llama checkScreenSize y updateFlags', () => {
    const spyCheck = jest.spyOn(component as any, 'checkScreenSize');
    const spyFlags = jest.spyOn(component, 'updateFlags');
    component.onResize();
    expect(spyCheck).toHaveBeenCalled();
    expect(spyFlags).toHaveBeenCalled();
  });

  it('ngOnInit: navega y hace replaceState, y activa handlers', async () => {
    const spyActivar = jest.spyOn(component, 'activarHandlers');
    component.ngOnInit();
    // deja correr el .then() de navigate
    await Promise.resolve();
    expect(routerMock.navigate).toHaveBeenCalled();
    expect(locationMock.replaceState).toHaveBeenCalledWith('principal?emp=test-guid');
    expect(spyActivar).toHaveBeenCalledWith('test-guid');
  });

  it('selectedTab: solo dispara accionResponsive cuando cambia', async () => {
    const spy = jest.spyOn(component, 'accionResponsive').mockResolvedValue();
    (component as any)._selectedTab = 'guia';
    component.selectedTab = 'guia';
    expect(spy).not.toHaveBeenCalled();

    component.selectedTab = 'historicos';
    expect(spy).toHaveBeenCalledWith('historicos');
  });

  it('accionResponsive("ver"): usa emp de la URL y guía global', async () => {
    busMock.request.mockClear();
    component.guiaGlobal = 'G-1';
    // simula ?emp=XYZ
    window.history.replaceState({}, '', 'http://localhost/principal?emp=XYZ');

    await component.accionResponsive('ver');

    expect(busMock.request).toHaveBeenCalledWith(
      'MF_OrquestadorPrincipal:accionadorMF',
      {
        accion: 'MF_ValidacionID:validEstGuia',
        data: { guia: 'G-1', guid: 'XYZ', accion: 'Comprobante_Envio' },
      }
    );
  });

  it('accionResponsive("historicos"): envía a MF_HistorialDetallado', async () => {
    busMock.request.mockClear();
    component.guiaGlobal = 'G-2';
    await component.accionResponsive('historicos');
    expect(busMock.request).toHaveBeenCalledWith(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: 'MF_HistorialDetallado:BuscarHistorial', data: { guia: 'G-2' } }
    );
  });

  it('activarHandlers: MF_ResultadoConsulta:ready devuelve GUID', async () => {
    let readyHandler: any;
    busMock.handle.mockImplementation((evt: string, h: any) => {
      if (evt === 'MF_ResultadoConsulta:ready') readyHandler = h;
    });
    component.activarHandlers('test-guid');
    const res = await readyHandler({});
    expect(res).toEqual({ GUID: 'test-guid' });
  });

  it('activarHandlers: accionadorMF setea MF_Mostrar y hace request (setTimeout 0)', async () => {
    jest.useFakeTimers();

    let accHandler: any;
    busMock.handle.mockImplementation((evt: string, h: any) => {
      if (evt === 'MF_OrquestadorPrincipal:accionadorMF') accHandler = h;
    });
    component.activarHandlers('guid');
    busMock.request.mockClear();

    await accHandler({ accion: 'Comprobante-Envio:accion', data: { foo: 'bar' } });
    expect(component.MF_Mostrar).toBe('Comprobante-Envio');

    // ejecuta el setTimeout(0)
    jest.runAllTimers();
    await Promise.resolve();
    expect(busMock.request).toHaveBeenCalledWith('Comprobante-Envio:accion', { data: { foo: 'bar' } });
  });

  it('mfeSizeMap: valores correctos', () => {
    expect(component.mfeSizeMap['MF_EvidenciasNovedades']).toEqual({ width: 'w-[48.3vw]', height: 'h-[68.8vh]' });
    expect(component.mfeSizeMap['MF_GestionCambios']).toEqual({ width: 'w-[57.3vw]', height: 'h-auto' });
    expect(component.mfeSizeMap['Comprobante_Envio']).toEqual({ width: 'w-[48.3vw]', height: 'h-[68.8vh]' });
  });
});
