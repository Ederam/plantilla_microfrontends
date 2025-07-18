import { Component, DestroyRef, ElementRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DigitsCommaDirective } from '../../../Directivas/comando-digitos.directive';
import { ConsultarGuiasService } from '../../Service/Consultar-guias.service';
import { MensajeServicio } from '../../Service/MensajeServicio';
import { TipoMensaje } from '../../Modelos/ModelosGuia';
import { RecaptchaModule, RecaptchaFormsModule } from 'ng-recaptcha-2';
@Component({
  selector: 'app-BarraBusqueda',
  templateUrl: './BarraBusqueda.html',
  styleUrl: './BarraBusqueda.css',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule,DigitsCommaDirective,FormsModule,RecaptchaModule, RecaptchaFormsModule ]
})

export class BarraBusquedaComponent {
    
}