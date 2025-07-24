import { Component, Input } from '@angular/core';

@Component({
  selector: 'mi-org-reclamo-oficina',
  imports: [],
  templateUrl: './reclamo-oficina.html'
})
export class ReclamoOficina {
  @Input() guia = 'guia de prueba';
  @Input() fechaReclamo = ' fecha de prueba';

  
}
