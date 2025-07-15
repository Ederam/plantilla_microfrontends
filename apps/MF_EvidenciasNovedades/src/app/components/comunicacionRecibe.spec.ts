import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComunicacionRecibe } from './comunicacionRecibe';

describe('ComunicacionRecibe', () => {
  let component: ComunicacionRecibe;
  let fixture: ComponentFixture<ComunicacionRecibe>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComunicacionRecibe],
    }).compileComponents();

    fixture = TestBed.createComponent(ComunicacionRecibe);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
