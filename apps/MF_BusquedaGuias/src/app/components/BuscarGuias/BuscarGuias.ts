import { Component, DestroyRef, ElementRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DigitsCommaDirective } from '../../../Directivas/comando-digitos.directive';
import { ConsultarGuiasService } from '../../Service/Consultar-guias.service';
import { MensajeServicio } from '../../Service/MensajeServicio';
import { TipoMensaje } from '../../Modelos/ModelosGuia';
import { RecaptchaModule, RecaptchaFormsModule } from 'ng-recaptcha-2';
import { environment } from 'apps/MF_BusquedaGuias/src/enviroments/environment.development';
@Component({
  selector: 'app-BuscarGuias',
  templateUrl: './BuscarGuias.html',
  styleUrl: './BuscarGuias.css',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule,DigitsCommaDirective,FormsModule,RecaptchaModule, RecaptchaFormsModule ]
})
export class BuscarGuiasComponent {
  private readonly _ConsultarGuias        = inject(ConsultarGuiasService);
  protected readonly uiMessage       = inject(MensajeServicio).message; // signal
  private readonly messageService = inject(MensajeServicio); 
  guiasConsulta:string=''; 
  isValidCaptcha = false;
  siteKey = '6Lfz85scAAAAABY5UyEQzyJRMKL_lnYFuoUj9hxk';
  @ViewChild('mensajeCaptcha') mensajeCaptcha = {} as ElementRef;

  
  constructor() {}

 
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
  private rutaInicio =`${environment.rutaInicio}`;

  buscarGuia(): void {    
    if(this.guiasConsulta===""){
         this.messageService.set(
            TipoMensaje.Error,
            'Para continuar debe al menos ingresar un número de guia',
          );
          return;
    }
    this._ConsultarGuias.ConsultarGuias(this.guiasConsulta).subscribe({
      next: resp => {
        if (!resp.operacionExitosa) {

          this.messageService.set(
            TipoMensaje.Error,
            resp.mensaje,
          );
          return;
        }
        this.messageService.set(TipoMensaje.Success, '');
        window.location.assign(`${this.rutaInicio}?emp=${resp.resultado.guid}`);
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

  onSolved(token: any) {
    /* envía token al backend */
  }
}
