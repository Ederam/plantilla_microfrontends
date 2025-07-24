import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosEvidenciasNovedades';
// import { RespuestaDto } from '../modelos/modelosEvidenciasNovedades';

@Component({
  selector: 'app-comunicacion-recibe',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './comunicacionRecibe.html',
  styleUrls: ['./comunicacionRecibe.css'],
})
export class ComunicacionRecibe {
  @Input() guia: string = '';
  intervalId!: any;

  constructor(private bus: MessageBusService) {}
  esSegundiIntento: boolean = false;
  ngOnInit(): void {
    this.recibirSegundoIntento();
    this.intervalId = setInterval(() => {
      this.current = (this.current + 1) % this.slides.length;
    }, 6000); // se cambia el slide cada 6 segundos
    this.ValidarActivarContador();
  }
  async recibirSegundoIntento() {
    this.bus.handle('MF_EvidenciasNovedades:recibirSegundoIntento', async (payload) => {
      this.esSegundiIntento = (payload as any).banderilla;
      console.log("this.esSegundiIntento: ", this.esSegundiIntento);
    });
  }
  slides = [
    {
      title: 'Sabías que…',
      content:
        'Con nosotros puedes realizar distintos cambios según el estado del envío',
      linkText: 'Hacer cambios',
    },
    {
      title: 'Información útil',
      content:
        'Puedes rastrear tu paquete en tiempo real desde nuestra plataforma',
      linkText: 'Hacer cambios',
    },
    {
      title: 'Ayuda disponible',
      content:
        'Nuestro equipo de soporte está disponible las 24 horas para ayudarte',
      linkText: 'Hacer cambios',
    },
  ];

  current = 0;

  next() {
    this.current = (this.current + 1) % this.slides.length;
  }

  prev() {
    this.current = (this.current - 1 + this.slides.length) % this.slides.length;
  }

  days!: string;
  hours!: string;
  minutes!: string;
  seconds!: string;
  esSegundoIntentoEntrega: boolean = false;
  accionInicioFecha!: Date;

  ValidarActivarContador() {
    this.accionInicioFecha = new Date('dec 25, 2025 10:00:00'); //simulacion fecha tiempo
    let tiempoFechaActual = this.accionInicioFecha.getTime();
    this.esSegundoIntentoEntrega = true; // simulacion segundo intento de entrega
    if (
      !this.accionInicioFecha != null ||
      (this.accionInicioFecha != undefined && this.esSegundoIntentoEntrega)
    ) {
      this.ActivarContador(tiempoFechaActual);
    }
  }

  ActivarContador(tiempoFechaActual: number) {
    const x = setInterval(() => {
      const now = new Date().getTime();
      const diff = tiempoFechaActual - now;

      if (diff <= 0) {
        clearInterval(x);
        return;
      }
      this.days = String(Math.floor(diff / (1000 * 60 * 60 * 24)));
      this.hours = String(
        Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      );
      this.minutes = String(
        Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      );
      this.seconds = String(Math.floor((diff % (1000 * 60)) / 1000));

      // Padding
      const days = +this.days < 10 ? `0${this.days}` : this.days;
      const hours = +this.hours < 10 ? `0${this.hours}` : this.hours;
      const minutes = +this.minutes < 10 ? `0${this.minutes}` : this.minutes;
      const seconds = +this.seconds < 10 ? `0${this.seconds}` : this.seconds;

      const countdownElements =
        document.getElementsByClassName('countdown-element');

      for (let i = 0; i < countdownElements.length; i++) {
        const className = countdownElements[i].classList[1];
        switch (className) {
          case 'days':
            countdownElements[i].innerHTML = days;
            break;
          case 'hours':
            countdownElements[i].innerHTML = hours;
            break;
          case 'minutes':
            countdownElements[i].innerHTML = minutes;
            break;
          case 'seconds':
            countdownElements[i].innerHTML = seconds;
            break;
        }
      }
    }, 1000);
  }
  async HacerCambios(): Promise<void> {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: 'MF_ValidacionID:hacerCambios', data: [] }
    );
  }
}
