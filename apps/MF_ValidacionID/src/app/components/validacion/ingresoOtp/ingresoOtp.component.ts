import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Input,
  Output,
  OnInit,
  OnDestroy,
  EventEmitter,
  Component,
  inject,
} from '@angular/core';
import { ValidacionService } from '../validacion.service';
import { ValidarOtpService } from '../../services/validar-otp.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ValidarOtpResponse } from '../../modelos/validar-otp-response.model';
import { RespuestaDto } from '../../../modelos/modelosValidacionID';

@Component({
  selector: 'app-ingreso-otp',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ingresoOtp.component.html',
  styleUrls: ['./ingresoOtp.component.scss'],
})
export class IngresoOtpComponent implements OnInit, OnDestroy {
  @Input() length = 6;
  @Output() otpVerified = new EventEmitter<string>();

  contador = 120;
  mostrarReenviar = false;
  codigoInvalido = false;
  digitos: string[] = [];
  loading = false;

  intentosFallidos = 0;
  maxIntentos = 3;

  private intervalId: ReturnType<typeof setInterval> | null = null;
  private readonly teclasPermitidas = [
    'Backspace',
    'Tab',
    'ArrowLeft',
    'ArrowRight',
  ];

  private validacionService = inject(ValidacionService);
  private validarOtpService = inject(ValidarOtpService);
  private bus = inject(MessageBusService);

  constructor() {
    this.digitos = new Array(this.length).fill('');
  }

  ngOnInit() {
    this.iniciarContador();
  }

  ngOnDestroy() {
    this.clearInterval();
  }

  private clearInterval() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private focusNext(input: HTMLInputElement) {
    (input.nextElementSibling as HTMLInputElement)?.focus();
  }

  private focusPrev(input: HTMLInputElement) {
    (input.previousElementSibling as HTMLInputElement)?.focus();
  }

  private verificarIntentos() {
    if (this.intentosFallidos >= this.maxIntentos) {
      this.validacionService.bloquearIntento();
      this.validacionService.forzarMostrarModalBloqueo();
      this.validacionService.setPaso(1);
    }
  }

  private iniciarContador() {
    this.clearInterval();
    this.contador = 120;
    this.mostrarReenviar = false;

    this.intervalId = setInterval(() => {
      this.contador--;
      if (this.contador <= 0) {
        this.mostrarReenviar = true;
        this.clearInterval();
      }
    }, 1000);
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    const tecla = event.key;
    const input = event.target as HTMLInputElement;
    const esNumero = /^[0-9]$/.test(tecla);

    if (!esNumero && !this.teclasPermitidas.includes(tecla)) {
      event.preventDefault();
      return;
    }

    if (esNumero) {
      this.digitos[index] = tecla;
      if (index < this.length - 1) this.focusNext(input);
      event.preventDefault();
    }

    if (tecla === 'Backspace') {
      if (this.digitos[index]) {
        this.digitos[index] = '';
      } else if (index > 0) {
        this.focusPrev(input);
      }
      event.preventDefault();
    }

    if (tecla === 'ArrowRight' && index < this.length - 1)
      this.focusNext(input);
    if (tecla === 'ArrowLeft' && index > 0) this.focusPrev(input);

    if (this.codigoCompleto) this.enviarCodigo();
  }

  private enviarCodigo() {
    const codigo = this.digitos.join('');
    const { guid, numeroGuia, actorSeleccionado, medioSeleccionado } =
      this.validacionService;

    if (actorSeleccionado === undefined) throw new Error('Actor no definido');
    if (medioSeleccionado === undefined) throw new Error('Medio no definido');

    if (guid && numeroGuia && actorSeleccionado && medioSeleccionado) {
      this.loading = true;
      this.validarOtpService
        .ValidarOtp(
          guid,
          numeroGuia,
          actorSeleccionado,
          medioSeleccionado,
          codigo
        )
        .subscribe({
          next: (resp: ValidarOtpResponse) => {
            if (resp.resultado?.validacionExitosa) {
              this.codigoInvalido = false;
              this.loading = false;
              this.irAlPasoSiguiente();
            } else {
              this.codigoInvalido = true;
              this.intentosFallidos++;
              this.loading = false;
              this.verificarIntentos();
            }
          },
          error: (err) => {
            console.error('Error validando OTP', err);
            this.codigoInvalido = true;
            this.loading = false;
            this.intentosFallidos++;
            this.verificarIntentos();
          },
        });
    }
  }

  reenviarCodigo() {
    this.iniciarContador();
    this.enviarCodigo();
  }

  private irAlPasoSiguiente() {
    this.bus.request<RespuestaDto>(
      'MF_ResultadosConsulta:mostrarDatosPosValidacion',
      {
        data: {
          guia: this.validacionService.numeroGuia,
          guid: this.validacionService.guid,
          accion: this.validacionService.accionSiguiente,
        },
      }
    );
  }

  get codigoCompleto(): boolean {
    return this.digitos.every((d) => d !== '');
  }

  getEstadoDigito() {
    if (this.codigoInvalido) return 'invalido';
    if (this.codigoCompleto) return 'valido';
    return 'digitando';
  }

  esDigitoLleno(index: number): boolean {
    return !!this.digitos[index]?.trim();
  }

  onPaste(event: ClipboardEvent, index: number) {
    event.preventDefault();
    const textoPegado = event.clipboardData?.getData('text') || '';
    const numerosPegados = textoPegado.replace(/\D/g, '').split('');

    if (numerosPegados.length === 0) return;

    for (let i = 0; i < numerosPegados.length && index + i < this.length; i++) {
      if (i + index < this.length) {
        this.digitos[index + i] = numerosPegados[i];
      }
    }

    if (this.codigoCompleto) {
      this.enviarCodigo();
    }
  }

  onPasteAll(event: ClipboardEvent) {
    event.preventDefault();
    const textoPegado = event.clipboardData?.getData('text') || '';
    const numerosPegados = textoPegado.replace(/\D/g, '').split('');

    if (numerosPegados.length === 0) return;

    for (let i = 0; i < numerosPegados.length && i < this.length; i++) {
      this.digitos[i] = numerosPegados[i];
    }

    if (this.codigoCompleto) {
      this.enviarCodigo();
    }
  }

  onInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, ''); // solo números

    if (!value) return;

    // Si pega varios dígitos de golpe (Ctrl+V o clic derecho)
    if (value.length > 1) {
      for (let i = 0; i < value.length && index + i < this.length; i++) {
        this.digitos[index + i] = value[i];
      }
    } else {
      this.digitos[index] = value;
    }

    // Evitar que queden todos en el mismo input
    input.value = this.digitos[index];

    if (this.codigoCompleto) {
      this.enviarCodigo();
    }
  }
}
