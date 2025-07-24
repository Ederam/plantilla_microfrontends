import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntregaFallida } from './entrega-fallida';

describe('EntregaFallida', () => {
  let component: EntregaFallida;
  let fixture: ComponentFixture<EntregaFallida>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntregaFallida],
    }).compileComponents();

    fixture = TestBed.createComponent(EntregaFallida);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
