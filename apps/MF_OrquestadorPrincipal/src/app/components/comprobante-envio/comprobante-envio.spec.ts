import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComprobanteEnvio } from './comprobante-envio';

describe('ComprobanteEnvio', () => {
  let component: ComprobanteEnvio;
  let fixture: ComponentFixture<ComprobanteEnvio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComprobanteEnvio],
    }).compileComponents();

    fixture = TestBed.createComponent(ComprobanteEnvio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
