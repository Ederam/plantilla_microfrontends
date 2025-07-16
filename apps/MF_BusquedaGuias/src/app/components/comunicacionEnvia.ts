import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

// DTO corregido sin 'public' (evita NG2003)
class ConsultarEstadoDto {
  guia: string;
  usuario: string;
  canalOrigen: string;

  constructor(guia: string, usuario: string, canalOrigen: string) {
    this.guia = guia;
    this.usuario = usuario;
    this.canalOrigen = canalOrigen;
  }
}

export class RespuestaDto<T = any> {
  constructor(
    public operacionExitosa : boolean, 
    public mensaje: string,
    public errores: string[] = [] ,
    public resultado: T | null = null
  ) {}
}

@Component({
  selector: 'app-comunicacion-envia',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './comunicacionEnvia.html',
})
export class ComunicacionEnvia {
  
  respuesta?: string;

  constructor(private bus: MessageBusService) {}

  async consultar() {
    const dto = new ConsultarEstadoDto(' ABC123', ' juan', ' Web');

    const respuesta = await this.bus.request<ConsultarEstadoDto, RespuestaDto>(
      'consultar-estado',
      dto
    );
    console.log('Respuesta recibida:', respuesta);
    this.respuesta = respuesta.mensaje;
  }
}
