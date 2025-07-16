import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

// DTOs locales
class ConsultarEstadoDto {
  constructor(
    public guia: string,
    public usuario: string,
    public canalOrigen: string
  ) {}
}

export class RespuestaDto<T = any> {
  constructor(
    public operacionExitosa: boolean,
    public mensaje: string,
    public errores: string[] = [],
    public resultado: T | null = null
  ) {}
}

@Component({
  selector: 'app-comunicacion-recibe',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './comunicacionRecibe.html',
  styleUrls: ['./comunicacionRecibe.css'],
})
export class ComunicacionRecibe {
  @Input() guia: string = '';

  constructor(private bus: MessageBusService) {}

  ngOnInit(): void {
    alert("entra componente")

    this.bus.emit('mostrar-toast', {
      message: 'Prueba de comunicación',
      type: 'success',
    });

    this.bus.handle<ConsultarEstadoDto, RespuestaDto>(
      'consultar-estado',
      async (req) => {
        console.log('Petición recibida:', req);

        return new RespuestaDto(
          true,
          `La guía ${req.guia} fue procesada por ${req.usuario}`,
          [],
          { guia: req.guia, usuario: req.usuario, canalOrigen: req.canalOrigen }
        );
      }
    );
  }
}
