import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosEvidenciasNovedades';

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

  constructor(private bus: MessageBusService) {}
  ngOnInit(): void {
    this.recibirObjActivarContadorResponsive();
    this.recibirObjActivarContador();
    this.intervalId = setInterval(() => {
      this.current = (this.current + 1) % this.slides.length;
    }, 6000); // se cambia el slide cada 6 segundos
  }

  async recibirObjActivarContador() {
    this.bus.handle('MF_EvidenciasNovedades:activarContador', async (payload) => {
      const data = (payload as any).data;
      if (data.accionInicioFecha != undefined && data.accionInicioFecha !== null) {
        this.ValidarActivarContador(data.accionInicioFecha, data.guia, data.entregado,data.bandera);
      }
      else{
        this.mostrarContador = false;
      }
    });
  }

    async recibirObjActivarContadorResponsive() {
      console.log('Recibiendo objeto para activar contador responsive');
      this.bus.handle('MF_EvidenciasNovedades:ActivarContadorResponsive', async (payload) => {
        const data = (payload as any).data;
        console.log('MF_EvidenciasNovedades:ActivarContadorResponsive',data);
        this.mostrarContador = data.activar;
      });
  }

  slides = [
    {
      title: 'Sabías que…',
      content:
        'Puedes realizar distintos cambios según el estado del envío',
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
        'Nuestro equipo de soporte está disponible para ayudarte',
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

  ValidarActivarContador(accionInicioFecha: Date, guia: string, entregado: string, bandera: boolean) {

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
    
    if (!accionInicioFecha != null && !accionInicioFecha != undefined && (entregado === '' || entregado === 'false')) {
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
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: 'MF_ValidacionID:validEstGuia', data: objEnviar }
    );
  }

  async accionGuia(accionF: number): Promise<void> {
    const params = new URLSearchParams(window.location.search);
    const guidURL = params.get('emp') || '';

    const objEnviar: { guia: string; guid: string; accion: string } = {
      guia: String(this.guia),
      guid: guidURL,
      accion:
        accionF === 1
          ? 'Comprobante_Envio'
          : accionF === 2
          ? 'MF_GestionCambios'
          : '',
    };

    try {
      if (accionF === 1) {
        // Flujo actual: validación ID antes de ver más
        await this.bus.request<RespuestaDto>(
          'MF_OrquestadorPrincipal:accionadorMF',
          { accion: 'MF_ValidacionID:validEstGuia', data: objEnviar }
        );
        return;
      } else if (accionF === 2) {
        // Mock de datos extra (lo dejé igual)
        this.guia.validada = true;
        this.guia.origen = {
          ...this.guia.origen,
          direccionRemitente:
            'Av. El Dorado #69-76 Torre 1, Bogotá, Cundinamarca',
          nombreRemitente: 'Camilo Andres Romero',
        };
        this.guia.destino = {
          ...this.guia.destino,
          direccionDestinatario:
            'Calle 74 #48-10 Laureles, Medellín, Antioquia',
          nombreDestinatario: 'Katherine Andrea Mosquera',
        };

        await this.bus.request<RespuestaDto>(
          'MF_OrquestadorPrincipal:accionadorMF',
          { accion: objEnviar.accion, data: objEnviar }
        );
      }
    } catch (error) {
      if ((error as Error).message === '401') {
        console.warn('Guía requiere validación OTP');
        await this.bus.request<RespuestaDto>(
          'MF_OrquestadorPrincipal:accionadorMF',
          { accion: 'MF_ValidacionID:validEstGuia', data: objEnviar }
        );
      } else {
        console.error('[GuiaCard] Error inesperado:', error);
      }
    }
  }
}
