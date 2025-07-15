import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DigitsCommaDirective } from '../../Directivas/comando-digitos.directive';
import { ConsultarGuiasService } from '../Service/Consultar-guias.service';
import { MensajeServicio } from '../Service/MensajeServicio';
import { TipoMensaje } from '../Modelos/ModelosGuia';

@Component({
  selector: 'app-comunicacion-envia',
  imports: [CommonModule,ReactiveFormsModule,DigitsCommaDirective,FormsModule],
  templateUrl: './comunicacionEnvia.html',
  styleUrl: './comunicacionEnvia.css',
  standalone: true
})
export class ComunicacionEnvia {
  private readonly destroyRef        = inject(DestroyRef);
  private readonly messageBus        = inject(MessageBusService);
  private readonly consultarGuiasSvc = inject(ConsultarGuiasService);
  protected readonly uiMessage       = inject(MensajeServicio).message; // signal
  private readonly messageService = inject(MensajeServicio); 

  constructor(private bus: MessageBusService, private _ConsultarGuias:ConsultarGuiasService) {}
  guiasConsulta:string='';
  textoInformativo:string='Puedes consultar hasta 5 guias separada por comas';
  ClaseInformativa:string ='text-info';
 
  iconMap: Record<TipoMensaje, string> = {
    [TipoMensaje.Info]: 'M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
    [TipoMensaje.Error]: 'M15 9l-6 6m0-6 6 6M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
    [TipoMensaje.Success]: '',
    [TipoMensaje.Warning]: ''
  };
  /** Devuelve el path que le corresponde al mensaje actual */
  get svgPath(): string {
    return this.iconMap[this.uiMessage().type];
  }

  buscarGuia(): void {   
    this._ConsultarGuias.ConsultarGuias(this.guiasConsulta).subscribe({
      next: resp => {
        if (!resp.operacionExitosa) {
           this.messageService.set(
            TipoMensaje.Error,
            resp.mensaje,
          );

          console.log(this.messageService.message)
          return;
        }

//        this.messageBus.emit('guia-buscada', { resp.resultado });
        this.messageService.set(
          TipoMensaje.Success,
          '¡Búsqueda completada con éxito!',
        );
      },
      error: () => {
         this.messageService.set(
          TipoMensaje.Error,
          'Error de red: vuelve a intentarlo.',
        );
      },
    });
  }





  // buscarGuia() {  
  //   this._ConsultarGuias.ConsultarGuias(this.guiasConsulta).subscribe(response=>{
  //     if(response.operacionExitosa){
  //       console.log('Finaliza Buscando guía...');    
  //     }else{        
  //       this.textoInformativo=response.mensaje,
  //       this.ClaseInformativa='text-error',
  //       this.SvgInformativa=this.iconMap['error'];
  //     }
  //       console.log(response);    
  //     })
  //   console.log('Entra Buscando guía...');
  //   this.bus.emit('guia-buscada', { guia: '123456789' });
  //   console.log('Finaliza Buscando guía...');
  // }


    onInputChange(value: string) {
    if (!value.trim()) {
     this.messageService.reset();
    }
  }
}
