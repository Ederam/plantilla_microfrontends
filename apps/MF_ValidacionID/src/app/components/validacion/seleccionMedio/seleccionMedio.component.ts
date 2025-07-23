import { Component, OnInit, inject } from '@angular/core';
import { ValidacionService } from '../validacion.service';
import { ConsultarMediosService } from '../../services/consultar-medios';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-seleccion-medio',
  templateUrl: './seleccionMedio.component.html',
  styleUrl: './seleccionMedio.component.scss',
})
export class SeleccionMedioComponent implements OnInit {
    private validacionService = inject(ValidacionService);
    private http = inject(HttpClient);
    private consultarMediosService = inject(ConsultarMediosService);
    
    correo: string | undefined;
    celular: string | undefined;

    ngOnInit() {
      const actor = this.validacionService.actorSeleccionado;
      const numeroGuia = this.validacionService.numeroGuia;
      const guid = this.validacionService.guid;

      if (!actor || !numeroGuia || !guid) {
        //Faltan datos básicos
        this.validacionService.setPaso(1);
        return;
      }

      this.consultarMediosService.ConsultarMedios(guid, numeroGuia, actor).subscribe({
        next: (resp: any) => {
          this.correo = resp.resultado.correoEnmascarado || 'Sin correo';
          this.celular = resp.resultado.celularEnmascarado || 'Sin celular';

          this.validacionService.setDatosContacto({
            correo: this.correo,
            celular: this.celular
          });
        },
        error: (err) => {
          console.error('Error al consultar datos de contacto', err)
          this.correo = 'Sin correo';
          this.celular = 'Sin celular';
        }
      });
    }


  seleccionar(tipo: 1 | 2) {
    this.validacionService.setTipo(tipo);
    this.validacionService.setPaso(3);
  }
}
