// src/app/Directivas/comando-digitos.directive.ts
import { Directive, HostListener } from '@angular/core';

@Directive({
  selector: '[appDigitsComma]',
  standalone: true,        // ①  OBLIGATORIO para usarla en `imports`
})
export class DigitsCommaDirective {
  @HostListener('input', ['$event'])
  onInput(e: Event) {
    const el = e.target as HTMLInputElement;
    el.value = el.value.replace(/[^0-9,]/g, '');
  }
}
