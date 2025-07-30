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
import { ActorTipo } from '../../modelos/EnumActores';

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

    const input = event.target as HTMLInputElement;
    const key = event.key;

    if (/[0-9]/.test(key)) {
      this.digitos[index] = key;

      if (index < this.length - 1) {
        const proximaEntrada = input.nextElementSibling as HTMLInputElement;
        if (proximaEntrada) proximaEntrada.focus();
      }
      event.preventDefault();
    } else if (key === 'Backspace') {
      if (this.digitos[index] !== '') {
        this.digitos[index] = '';
      } else if (index > 0) {
        const entradaAnterior =
          input.previousElementSibling as HTMLInputElement;
        if (entradaAnterior) entradaAnterior.focus();
      }
      event.preventDefault();
    } else if (key === 'ArrowRight') {
      if (index < this.length - 1) {
        const proximaEntrada = input.nextElementSibling as HTMLInputElement;
        if (proximaEntrada) proximaEntrada.focus();
      }
    } else if (key === 'ArrowLeft') {
      if (index > 0) {
        const entradaAnterior =
          input.previousElementSibling as HTMLInputElement;
        if (entradaAnterior) entradaAnterior.focus();
      }
    } else {
      event.preventDefault();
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

    if (datos.guid && datos.numeroGuia && datos.actor && datos.medio) {
      /*Se debe quitar ya que es solo para pruebas*/

      this.irAlPasoSiguiente();

      //Llamada al back
      this.validarOtpService
        .ValidarOtp(
          datos.guid,
          datos.numeroGuia,
          datos.actor,
          datos.medio,
          codigo
        )
        .subscribe({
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
            console.error('Error validando OTP', err);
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

  async irAlPasoSiguiente() {
    console.log(
      'this.validacionService.accionSiguiente: ',
      this.validacionService.accionSiguiente
    );
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      {
        accion: `${this.validacionService.accionSiguiente}:recibirGuia`,
        data: {
          guia: this.validacionService.numeroGuia,
          actor:
            this.validacionService.actorSeleccionado === 1
              ? ActorTipo.Remitente
              : ActorTipo.Destinatario,
        },
      }
    );
  }

  get codigoCompleto(): boolean {
    return this.digitos.every((d) => d !== '');
  }
}
