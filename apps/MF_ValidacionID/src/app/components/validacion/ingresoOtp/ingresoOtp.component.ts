import { CommonModule } from '@angular/common';
import { 
    Input,
    Output, 
    OnInit,
    EventEmitter, 
    Component, 
    inject
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ValidacionService } from '../validacion.service';

@Component({
  selector: 'app-ingreso-otp',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ingresoOtp.component.html',
  styleUrl: './ingresoOtp.component.scss',
})

export class IngresoOtpComponent implements OnInit{
    @Input() length = 6;
    @Output() otpVerified = new EventEmitter<string>();

    private validacionService = inject(ValidacionService);

    contador = 60;
    intervalId: ReturnType<typeof setInterval> | null = null;
    mostrarReenviar = false;
    digitos: string[] = [];

    intentos = 0;
    maxIntentos = 3;

    constructor() {
        this.digitos = new Array(this.length).fill('');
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
                    clearInterval(this.intervalId)
                }
            }
        },1000);
    }

    onKeyDown(event: KeyboardEvent, index: number) {

        if (this.validacionService.esBloqueado()) {
            console.warn('Intentos bloqueados. Espera a que pase el tiempo.');
            return;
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
        }
        else if (key ==='Backspace') {
            if (this.digitos[index] !== '') {
                this.digitos[index] = '';
            } else if (index > 0) {
                const entradaAnterior = input.previousElementSibling as HTMLInputElement;
                if (entradaAnterior) entradaAnterior.focus();
            }
            event.preventDefault();
        }
        else if (key === 'ArrowRight') {
            if (index < this.length - 1) {
                const proximaEntrada = input.nextElementSibling as HTMLInputElement;
                if (proximaEntrada) proximaEntrada.focus();
            }
        }
        else if (key === 'ArrowLeft') {
            if (index > 0) {
                const entradaAnterior = input.previousElementSibling as HTMLInputElement;
                if (entradaAnterior) entradaAnterior.focus();
            }
        }
        else {
            event.preventDefault();
        }

        if (this.codigoCompleto) {
            this.enviarCodigo();
        }
    }

    enviarCodigo() {
        const codigo = this.digitos.join('');
        console.log('Código ingresado:', codigo);
        
        //Llamada al back
        const esValido = false;

        if (esValido) {
            this.otpVerified.emit(codigo);
        } else {
            this.intentos++;
            if (this.intentos >= this.maxIntentos) 
             {
                console.warn('Máximo de intentos alcanzado');
                this.validacionService.bloquear();
            } else {
                console.warn(`Intento fallido. Intentos usados: $(this.intentos)`);
            }
        }
    }

    reenviarCodigo() {
        console.log('Reenviando código...');
        this.iniciarContador();
    }

    get codigoCompleto(): boolean {
        return this.digitos.every(d => d!== '');
    }

}
