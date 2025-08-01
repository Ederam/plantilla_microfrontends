import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusquedaGuias } from './busquedaGuias';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';

describe('BusquedaGuias', () => {
  let component: BusquedaGuias;
  let fixture: ComponentFixture<BusquedaGuias>;
  let router: Router;
  let location: Location;

  const routerMock = {
    navigate: jest.fn().mockResolvedValue(true),
  };

  const locationMock = {
    replaceState: jest.fn(),
  };

  const activatedRouteMock = {};

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BusquedaGuias], // ✅ porque es standalone
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: Location, useValue: locationMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BusquedaGuias);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    fixture.detectChanges();
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debería llamar a router.navigate con los argumentos correctos en ngOnInit', async () => {
    await component.ngOnInit();

    expect(router.navigate).toHaveBeenCalledWith(
      [{ outlets: { MF_BusquedaGuias: ['MF_BusquedaGuias'] } }],
      { relativeTo: activatedRouteMock, skipLocationChange: true }
    );
  });

  it('debería llamar a location.replaceState después de navegar', async () => {
    await component.ngOnInit();
    expect(location.replaceState).toHaveBeenCalledWith('');
  });
});
