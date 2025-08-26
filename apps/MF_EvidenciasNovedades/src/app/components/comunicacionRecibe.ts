import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosEvidenciasNovedades';
import { environment } from '../environments/environment.development';

@Component({
  selector: 'app-comunicacion-recibe',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './comunicacionRecibe.html',
  styleUrls: ['./comunicacionRecibe.css'],
})
export class ComunicacionRecibe {
  @Input() guia: any;
  intervalId!: any;
  mostrarContador: boolean = false;
  mostrarHacerCambios= false;
  isMobile: boolean = false;

  constructor(private bus: MessageBusService) {}
  ngOnInit(): void {
    this.recibirObjActivarContadorResponsive();
    this.recibirObjActivarContador();    
    this.intervalId = setInterval(() => {
      this.current = (this.current + 1) % this.slides.length;
    }, 6000); // se cambia el slide cada 6 segundos
  }

  async recibirObjActivarContador() {
    const estadosFiltrar:string[] = environment.filtros.estados.split(',');
    this.bus.handle(
      'MF_EvidenciasNovedades:activarContador',
      async (payload) => {
        const data = (payload as any).data;                
        this.guia = data.guia;
        //this.mostrarHacerCambios = !estadosFiltrar.includes(data.estado)
        if (
          data.accionInicioFecha != undefined &&
          data.accionInicioFecha !== null
        ) {
          this.ValidarActivarContador(
            data.accionInicioFecha,
            data.guia,
            data.entregado,
            data.bandera
          );
        } else {
          this.mostrarContador = false;
        }
      }
    );
  }

  async recibirObjActivarContadorResponsive() {
    this.bus.handle(
      'MF_EvidenciasNovedades:ActivarContadorResponsive',
      async (payload) => {
        const data = (payload as any).data;
        this.mostrarContador = data.activar;
        data.fecha = this.convertirFecha(data.fecha);
        this.ValidarActivarContador(data.fecha, data.guia, data.entregado, data.activar);
      }
    );
  }

  slides = [
    {
      title: 'Sabías que…',
      content: 'Puedes realizar distintos cambios según el estado del envío',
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
      content: 'Nuestro equipo de soporte está disponible para ayudarte',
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
  fechaConversion: Date = new Date();

  ValidarActivarContador(
    accionInicioFecha: Date,
    guia: string,
    entregado: string,
    bandera: boolean
  ) {
    this.isMobile = bandera;
    const date = new Date(accionInicioFecha);
    const resultado = date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    accionInicioFecha = new Date(resultado);
    let tiempoFechaActual = accionInicioFecha.getTime();

    if (
      !accionInicioFecha != null &&
      !accionInicioFecha != undefined &&
      (entregado === '' || entregado === 'false')
    ) {
      this.ActivarContador(tiempoFechaActual);
    }
  }

  ActivarContador(tiempoFechaActual: number) {
    this.mostrarContador = true;
    const x = setInterval(() => {
      const now = new Date().getTime();
      const diff = tiempoFechaActual - now;
      if (diff <= 0) {
        clearInterval(x);
        // return;
      }

      this.days = String(Math.floor(diff / (1000 * 60 * 60 * 24)));
      this.hours = String(
        Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      );
      this.minutes = String(
        Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      );

      this.seconds = String(Math.floor((diff % (1000 * 60)) / 1000));
      (['days', 'hours', 'minutes', 'seconds'] as const).forEach((key) => {
        if (parseInt((this as any)[key]) <= 0) {
          (this as any)[key] = '00';
        }
      });
    }, 500);
  }

  async HacerCambios(): Promise<void> {
    const urlParams = new URLSearchParams(window.location.search);
    const emp = urlParams.get('emp') ?? '';
    const objEnviar: { guia: string; guid: string; accion: string } = {
      guia: this.guia,
      guid: emp,
      accion: 'MF_GestionCambios',
    };    
    
    await this.bus.request<RespuestaDto>(
      'MF_ResultadosConsulta:mostrarDatosPosValidacion',
      {
        data: objEnviar,
      }
    );
  }

  convertirFecha(fecha: string): string {
    const partes = fecha.split('/');
    if (partes.length !== 3) return '';
    const [dia, mes, año] = partes;
  return `${año}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
  }
}
