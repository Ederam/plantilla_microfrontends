import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ValidacionService } from '../validacion.service';
import { ConsultarMediosService } from '../../services/consultar-medios';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-seleccion-medio',
  templateUrl: './seleccionMedio.component.html',
  styleUrl: './seleccionMedio.component.scss',
})
export class SeleccionMedioComponent implements OnInit {
    private router = inject(Router);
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
        this.router.navigate(['/validacion/seleccionActor']);
        return;
      }
      console.log('Guid:',guid);
      console.log('Número Guia:',numeroGuia);
      console.log('Actor:',actor);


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
    this.router.navigate(['/validacion/ingresoOtp']);
  }
}
