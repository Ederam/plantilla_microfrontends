import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusquedaGuias } from './busquedaGuias';

describe('BusquedaGuias', () => {
  let component: BusquedaGuias;
  let fixture: ComponentFixture<BusquedaGuias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BusquedaGuias],
    }).compileComponents();

    fixture = TestBed.createComponent(BusquedaGuias);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
