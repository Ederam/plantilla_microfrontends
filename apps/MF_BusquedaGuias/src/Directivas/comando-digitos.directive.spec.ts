import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DigitsCommaDirective } from './comando-digitos.directive';
import { By } from '@angular/platform-browser';

@Component({
  standalone: true,
  imports: [DigitsCommaDirective],
  template: `<input type="text" appDigitsComma />`,
})
class TestHostComponent {}

describe('DigitsCommaDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(() => {
    fixture = TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).createComponent(TestHostComponent);

    fixture.detectChanges(); // importante
  });

  it('debería eliminar caracteres que no sean números o comas', () => {
    const input = fixture.debugElement.query(By.css('input')).nativeElement as HTMLInputElement;
    input.value = 'abc123,4@#xyz';
    
    // Disparar el evento de input
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.value).toBe('123,4');
  });
});
