import { CommonModule } from '@angular/common';
import {
  Input,
  Output,
  OnInit,
  EventEmitter,
  Component,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ValidacionService } from '../validacion.service';
import { ValidarOtpService } from '../../services/validar-otp';
import { ValidarOtpResponse } from '../../modelos/validar-otp-response.model';
import { RespuestaDto } from '../../../modelos/modelosValidacionID';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

@Component({
  selector: 'app-ingreso-otp',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ingresoOtp.component.html',
  styleUrl: './ingresoOtp.component.scss',
})
export class IngresoOtpComponent implements OnInit {
  @Input() length = 6;
  @Output() otpVerified = new EventEmitter<string>();

  private validacionService = inject(ValidacionService);
  private validarOtpService = inject(ValidarOtpService);
  private bus = inject(MessageBusService);

  contador = 60;
  intervalId: ReturnType<typeof setInterval> | null = null;
  mostrarReenviar = false;
  codigoInvalido = false;
  digitos: string[] = [];

  intentosFallidos = 0;
  maxIntentos = 3;

  constructor() {
    this.digitos = new Array(this.length).fill('');
  }

  verificarIntentos() {
    if (this.intentosFallidos >= this.maxIntentos) {
      this.validacionService.bloquear();
    }
  }

  ngOnInit() {
    this.iniciarContador();
  }

  iniciarContador() {
    this.contador = 60;
    this.mostrarReenviar = false;

    this.intervalId = setInterval(() => {
      this.contador--;
      if (this.contador <= 0) {
        this.mostrarReenviar = true;
        if (this.intervalId) {
          clearInterval(this.intervalId);
        }
      }
    }, 1000);
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    const allowed = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight'];
    if (!/^\d$/.test(event.key) && !allowed.includes(event.key)) {
      event.preventDefault();
    }

    verificarIntentos() {
        if (this.intentosFallidos >= this.maxIntentos) {
            this.validacionService.bloquearIntento();
            this.validacionService.forzarMostrarModalBloqueo();
            this.validacionService.setPaso(1);
        }
    }

    if (this.codigoCompleto) {
      this.enviarCodigo();
    }
  }

  enviarCodigo() {
    const codigo = this.digitos.join('');
    const esValido = false;

    const datos = {
      guid: this.validacionService.guid,
      numeroGuia: this.validacionService.numeroGuia,
      actor: this.validacionService.actorSeleccionado,
      medio: this.validacionService.medioSeleccionado,
    };

    if (datos.actor === undefined) {
      throw new Error('Actor no definido');
    }

    if (datos.medio === undefined) {
      throw new Error('Medio no definido');
    }

    onKeyDown(event: KeyboardEvent, index: number) {
        const tecla = event.key;
        const input = event.target as HTMLInputElement;

        const teclasPermitidas = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight'];
        const esNumero = /^[0-9]$/.test(tecla);

        if (!esNumero && !teclasPermitidas.includes(tecla)) {
            event.preventDefault();
            return;
        }

        if (esNumero) {
            this.digitos[index] = tecla;

            if (index < this.length - 1) {
                const proximaEntrada = input.nextElementSibling as HTMLInputElement;
                if (proximaEntrada) proximaEntrada.focus();
            }

            event.preventDefault();
        }

        if (tecla === 'Backspace') {
            if (this.digitos[index] !== '') {
                this.digitos[index] = '';
            } else if (index > 0) {
                const entradaAnterior = input.previousElementSibling as HTMLInputElement;
                if (entradaAnterior) entradaAnterior.focus();
            }

            event.preventDefault();
        }

        if (tecla === 'ArrowRight' && index < this.length - 1) {
            const proximaEntrada = input.nextElementSibling as HTMLInputElement;
            if (proximaEntrada) proximaEntrada.focus();
        }

        if (tecla === 'ArrowLeft' && index > 0) {
            const entradaAnterior = input.previousElementSibling as HTMLInputElement;
            if (entradaAnterior) entradaAnterior.focus();
        }

        if (this.codigoCompleto) {
            this.enviarCodigo();
        }
    }

    enviarCodigo() {        
        const codigo = this.digitos.join('');

        const datos = {
            guid: this.validacionService.guid,
            numeroGuia: this.validacionService.numeroGuia,
            actor: this.validacionService.actorSeleccionado,
            medio: this.validacionService.medioSeleccionado,
        }

        if (datos.actor === undefined){
        throw new Error('Actor no definido');
        }

        if (datos.medio === undefined){
        throw new Error('Medio no definido');
        }

        if (datos.guid && datos.numeroGuia && datos.actor && datos.medio) {
            
            //Llamada al back
            this.validarOtpService.ValidarOtp(datos.guid, datos.numeroGuia, datos.actor, datos.medio, codigo).subscribe({
                next: (resp: ValidarOtpResponse) => {
                    if (resp.resultado?.validacionExitosa) {
                        console.log('OTP válido: ', resp.resultado.mensaje);
                        this.codigoInvalido = false;
                        this.irAlPasoSiguiente();
                    } else {
                        console.warn('OTP inválido:', resp.resultado.mensaje);
                        this.codigoInvalido = true;
                        this.intentosFallidos++;
                        this.verificarIntentos();
                    }
                },
                error: (err) => {
                console.error('Error validando OTP', err)
                this.codigoInvalido = true;
                this.intentosFallidos++;
                this.verificarIntentos();
                },
            });
        }
    }

  reenviarCodigo() {
    this.iniciarContador();
  }

    getEstadoDigito(){
        
        if (this.codigoInvalido) {return 'invalido'};
        if (this.codigoCompleto) {return 'valido'};
        return 'digitando';
    }

    esDigitoLleno(index: number): boolean {
        return !!this.digitos[index]?.trim();
    }
}
