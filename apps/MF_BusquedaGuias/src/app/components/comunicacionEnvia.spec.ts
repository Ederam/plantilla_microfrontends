import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComunicacionEnvia } from './comunicacionEnvia';

describe('ComunicacionEnvia', () => {
  let component: ComunicacionEnvia;
  let fixture: ComponentFixture<ComunicacionEnvia>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComunicacionEnvia],
    }).compileComponents();

    fixture = TestBed.createComponent(ComunicacionEnvia);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
