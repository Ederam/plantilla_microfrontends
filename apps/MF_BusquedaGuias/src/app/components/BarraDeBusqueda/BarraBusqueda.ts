import {
  Component,
  DestroyRef,
  ElementRef,
  inject,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DigitsCommaDirective } from '../../../Directivas/comando-digitos.directive';
import { ConsultarGuiasService } from '../../Service/Consultar-guias.service';
import { MensajeServicio } from '../../Service/MensajeServicio';
import { TipoMensaje } from '../../Modelos/ModelosGuia';
import { RecaptchaModule, RecaptchaFormsModule } from 'ng-recaptcha-2';
import { environment } from 'apps/MF_BusquedaGuias/src/enviroments/environment.development';
@Component({
  selector: 'app-barrabusqueda',
  templateUrl: './BarraBusqueda.html',
  styleUrl: './BarraBusqueda.css',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RecaptchaModule,
    RecaptchaFormsModule,
  ],
})
export class BarraBusquedaComponent {
  public readonly messageService = inject(MensajeServicio);
  private readonly _ConsultarGuias = inject(ConsultarGuiasService);
  private rutaInicio = `${environment.rutaInicio}`;
  guiasConsulta = '';

  buscarGuia(): void {
    const guia = this.guiasConsulta?.trim();

    if (!guia) {
      this.mostrarMensajeError(
        'Para continuar debe al menos ingresar un número de guia'
      );
      return;
    }

    this._ConsultarGuias.ConsultarGuias(guia).subscribe({
      next: (resp) => this.procesarRespuesta(resp),
      error: () =>
        this.mostrarMensajeError('Error de red: vuelve a intentarlo.'),
    });
  }

  private mostrarMensajeError(mensaje: string): void {
    this.messageService.set(TipoMensaje.Error, mensaje);
  }

  private procesarRespuesta(resp: any): void {
    if (!resp?.operacionExitosa) {
      this.mostrarMensajeError(resp?.mensaje || 'Ocurrió un error desconocido');
      return;
    }

    this.messageService.set(TipoMensaje.Success, '');
    window.location.assign(`${this.rutaInicio}?emp=${resp.resultado.guid}`);
  }
}
