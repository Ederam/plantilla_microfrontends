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
import { ValidarOtpService } from '../../services/validar-otp.service';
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

  contador = 120;
  intervalId: ReturnType<typeof setInterval> | null = null;
  mostrarReenviar = false;
  codigoInvalido = false;
  digitos: string[] = [];

  intentosFallidos = 0;
  maxIntentos = 3;

  //Desde el constructor vacía el arreglo de digitos
  constructor() {
    this.digitos = new Array(this.length).fill('');
  }

  //Si la cantidad de intentos ya es la permitida se activa el bloqueo, se fuerza a mostrar la modal de bloqueo y se devuelve al paso inicial
  verificarIntentos() {
    if (this.intentosFallidos >= this.maxIntentos) {
      this.validacionService.bloquearIntento();
      this.validacionService.forzarMostrarModalBloqueo();
      this.validacionService.setPaso(1);
    }
  }

  //Inicializa el contador que registra cuanto tiempo tiene para generar otro código
  ngOnInit() {
    this.iniciarContador();
  }

  //Administra el contador, arranca desde el inicio o desde cuando vuelvan a generar otro código OTP
  iniciarContador() {
    this.contador = 5;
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

  //Debido a que el llenado del código es el que dispara la validación se tiene la lógica para llamar el validar
  //además se valida que las teclas solo sean numeros, tab, backspace o las flechas izquierda y derecha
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
        const entradaAnterior =
          input.previousElementSibling as HTMLInputElement;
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

    //Si el código ya está completo se valida el OTP
    if (this.codigoCompleto) {
      this.enviarCodigo();
    }
  }

  //Realiza el llamado al validador, verifica la cantidad de intentos, si es correcto llama al paso siguiente (Ver más o Modificar)
  enviarCodigo() {
    const codigo = this.digitos.join('');

    const datos = {
      guid: this.validacionService.guid,
      numeroGuia: this.validacionService.numeroGuia,
      actor: this.validacionService.actorSeleccionado,
      medio: this.validacionService.medioSeleccionado,
    };

    if (datos.actor === undefined) throw new Error('Actor no definido');

    if (datos.medio === undefined) throw new Error('Medio no definido');

    if (datos.guid && datos.numeroGuia && datos.actor && datos.medio) {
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

  //Si se vence el código da la opción de volverlo a generar y reiniciar el contador
  reenviarCodigo() {
    this.iniciarContador();
    this.enviarCodigo();
  }

  //Continua con el proceso (Ver Más o Modificar)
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

  //Evalua que ninguno de los digitos este vacío
  get codigoCompleto(): boolean {
    return this.digitos.every((d) => d !== '');
  }

  //Verifica si el código se está digitando, esta completo y es válido o es inválido
  getEstadoDigito() {
    if (this.codigoInvalido) {
      return 'invalido';
    }
    if (this.codigoCompleto) {
      return 'valido';
    }
    return 'digitando';
  }

  //Verifica digito por digito si ya se diligenció
  esDigitoLleno(index: number): boolean {
    return !!this.digitos[index]?.trim();
  }
}
