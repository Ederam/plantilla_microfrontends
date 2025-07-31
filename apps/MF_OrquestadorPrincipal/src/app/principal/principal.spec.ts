import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Principal } from './principal';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { of } from 'rxjs';

describe('Principal', () => {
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
    routerMock = {
      navigate: jest.fn().mockResolvedValue(true),
    };
    locationMock = {
      replaceState: jest.fn(),
    };
    routeMock = {
      snapshot: {
        queryParamMap: {
          get: jest.fn().mockReturnValue('test-guid'),
        },
      },
    };
    busMock = {
      handle: jest.fn(),
      request: jest.fn().mockResolvedValue({}),
    };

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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle mostrarPanel when colapsarPanel is called', () => {
    const initial = component.mostrarPanel;
    component.colapsarPanel();
    expect(component.mostrarPanel).toBe(!initial);
  });

  it('should set isMobile to true if window width < 768', () => {
    // @ts-ignore
    window.innerWidth = 500;
    component['checkScreenSize']();
    expect(component.isMobile).toBe(true);
  });

  it('should set isMobile to false if window width >= 768', () => {
    // @ts-ignore
    window.innerWidth = 900;
    component['checkScreenSize']();
    expect(component.isMobile).toBe(false);
  });

  it('should call bus.request in simularSegundoInt', async () => {
    await component.simularSegundoInt();
    expect(busMock.request).toHaveBeenCalledWith(
      'MF_EvidenciasNovedades:recibirSegundoIntento',
      { banderilla: true }
    );
  });

  it('should call checkScreenSize on resize', () => {
    const spy = jest.spyOn(component as any, 'checkScreenSize');
    component.onResize();
    expect(spy).toHaveBeenCalled();
  });

  it('should call router.navigate and location.replaceState on ngOnInit', async () => {
    jest.spyOn(routerMock, 'navigate').mockResolvedValue(true);
    jest.spyOn(locationMock, 'replaceState');
    await component.ngOnInit();
    expect(routerMock.navigate).toHaveBeenCalled();
    expect(locationMock.replaceState).toHaveBeenCalledWith('principal?emp=test-guid');
  });

  it('should set MF_Mostrar and call bus.request in accionadorMF handler', async () => {
    let accionadorHandler: any;
    busMock.handle.mockImplementation((event: string, handler: any) => {
      if (event === 'MF_OrquestadorPrincipal:accionadorMF') {
        accionadorHandler = handler;
      }
    });
    component.ngOnInit();
    busMock.request.mockClear(); // Clear previous calls before test
    await accionadorHandler({ accion: 'Comprobante-Envio:accion', data: { foo: 'bar' } });
    expect(component.MF_Mostrar).toBe('Comprobante-Envio');
    expect(busMock.request).toHaveBeenCalledWith('Comprobante-Envio:accion', { data: { foo: 'bar' } });
  });

  it('should return GUID in MF_ResultadoConsulta:ready handler', async () => {
    let readyHandler: any;
    busMock.handle.mockImplementation((event: string, handler: any) => {
      if (event === 'MF_ResultadoConsulta:ready') {
        readyHandler = handler;
      }
    });
    component.ngOnInit();
    const result = await readyHandler({});
    expect(result).toEqual({ GUID: 'test-guid' });
  });

  it('should have correct mfeSizeMap values', () => {
    expect(component.mfeSizeMap['MF_EvidenciasNovedades']).toEqual({ width: 'w-[48.3vw]', height: 'h-[68.8vh]' });
    expect(component.mfeSizeMap['MF_GestionCambios']).toEqual({ width: 'w-[48.3vw]', height: 'h-[47.4vh]' });
    expect(component.mfeSizeMap['Comprobante_Envio']).toEqual({ width: 'w-[48.3vw]', height: 'h-[68.8vh]' });
  });
});
