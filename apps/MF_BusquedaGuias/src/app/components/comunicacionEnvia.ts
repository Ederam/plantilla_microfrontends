import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DigitsCommaDirective } from '../../Directivas/comando-digitos.directive';
import { ConsultarGuiasService } from '../Service/Consultar-guias.service';
import { MensajeServicio } from '../Service/MensajeServicio';
import { TipoMensaje } from '../Modelos/ModelosGuia';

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
    public operacionExitosa: boolean,
    public mensaje: string,
    public errores: string[] = [],
    public resultado: T | null = null
  ) {}
}

@Component({
  selector: 'app-comunicacion-envia',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DigitsCommaDirective,
    FormsModule,
  ],
  standalone: true,
  templateUrl: './comunicacionEnvia.html',
  styleUrl: './comunicacionEnvia.css',
})
export class ComunicacionEnvia {
  private readonly destroyRef = inject(DestroyRef);
  private readonly messageBus = inject(MessageBusService);
  private readonly consultarGuiasSvc = inject(ConsultarGuiasService);
  protected readonly uiMessage = inject(MensajeServicio).message; // signal
  private readonly messageService = inject(MensajeServicio);

  constructor() {}
  guiasConsulta = '';
  textoInformativo = 'Puedes consultar hasta 5 guias separada por comas';
  ClaseInformativa = 'text-info';

  iconMap: Record<TipoMensaje, string> = {
    [TipoMensaje.Info]:
      'M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
    [TipoMensaje.Error]:
      'M15 9l-6 6m0-6 6 6M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
    [TipoMensaje.Success]: '',
    [TipoMensaje.Warning]: '',
  };

  /** Devuelve el path que le corresponde al mensaje actual */
  get svgPath(): string {
    return this.iconMap[this.uiMessage().type];
  }

  buscarGuia(): void {
    debugger;
    if (this.guiasConsulta === '') {
      this.messageService.set(
        TipoMensaje.Error,
        'Para continuar debe al menos ingresar un número de guia'
      );
      return;
    }

    this._ConsultarGuias.ConsultarGuias(this.guiasConsulta).subscribe({
      next: (resp) => {
        if (!resp.operacionExitosa) {
          this.messageService.set(TipoMensaje.Error, resp.mensaje);
          return;
        }

        //        this.messageBus.emit('guia-buscada', { resp.resultado });
        this.messageService.set(TipoMensaje.Success, '');
      },
      error: () => {
        this.messageService.set(
          TipoMensaje.Error,
          'Error de red: vuelve a intentarlo.'
        );
      },
    });
  }

  onInputChange(value: string) {
    if (!value.trim()) {
      this.messageService.reset();
    }
  }
}
