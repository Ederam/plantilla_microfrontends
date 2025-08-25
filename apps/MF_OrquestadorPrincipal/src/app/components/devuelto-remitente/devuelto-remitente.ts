import {
  Component,
  Input,
  OnInit,
  AfterViewInit,
  OnDestroy,
  inject,
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Subject, forkJoin, of } from 'rxjs';
import { catchError, takeUntil, map } from 'rxjs/operators';
import { DevueltoRemitenteService } from '../../Services/devuelto-remitente.service';
import { ResultadoDevueltoRemitente } from '../../interfaces/resultado-devuelto-remitente.interface';
import { Respuesta } from '../../interfaces/respuesta.interface';
import { ResultadoIntentoEntrega } from '../../interfaces/resultado-intento-entrega.interface';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

type BloqueIntento = {
  fecha: string | null;
  motivo?: string | null;
  hora: string | null;
};

@Component({
  selector: 'mi-org-devuelto-remitente',
  standalone: true,
  imports: [CommonModule],
  providers: [DatePipe],
  templateUrl: './devuelto-remitente.html',
  styleUrls: ['./devuelto-remitente.scss'],
})
export class DevueltoRemitente implements OnInit, OnDestroy {
  private static _seq = 0;
  private id = ++DevueltoRemitente._seq;

  @Input() numeroGuia?: string;
  @Input() evidenciaUrl = '/assets/imagenes/entrega-fallida.png';

  cargando = false;
  error: string | null = null;
  mostrarImanges = false;
  intento1: BloqueIntento = { fecha: null, motivo: null, hora: null };
  intento2: BloqueIntento = { fecha: null, motivo: null, hora: null };
  devolucion: {
    fecha: string | null;
    hora: string | null;
    guia: string | null;
  } = {
    fecha: null,
    hora: null,
    guia: null,
  };

  private srv = inject(DevueltoRemitenteService);
  private date = inject(DatePipe);
  private bus = inject(MessageBusService);
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.bus.handle('Devuelto-Remitente:obtenerGuia', async (payload: any) => {
      this.numeroGuia = payload.data.guia;      
      if (!this.numeroGuia) {
        this.error = 'Falta el número de guía para consultar el detalle.';
        return;
      }
      this.cargarDatos(this.numeroGuia);
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private cargarDatos(numeroGuia: string) {
    console.log(numeroGuia);
    
    this.cargando = true;
    this.error = null;

    forkJoin({
      devuelto: this.srv.obtenerInfoDevueltoRemitente(numeroGuia).pipe(
        map((r: Respuesta<ResultadoDevueltoRemitente>) => r?.resultado ?? null),
        catchError(() => of<null>(null))
      ),
      intento1: this.srv.obtenerPrimerIntentoEntrega(numeroGuia).pipe(
        map((r: Respuesta<ResultadoIntentoEntrega>) => r?.resultado ?? null),
        catchError(() => of<null>(null))
      ),
      intento2: this.srv.obtenerSegundoIntentoEntrega(numeroGuia).pipe(
        map((r: Respuesta<ResultadoIntentoEntrega>) => r?.resultado ?? null),
        catchError(() => of<null>(null))
      ),
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ devuelto, intento1, intento2 }) => {
          console.log(devuelto);
          
          // Devolución                    
          if (devuelto) {
            this.devolucion = {
              fecha: this.formatearFecha(devuelto.devueltoRemitente),
              hora: this.formatearHora(devuelto.devueltoRemitente),
              guia: this.numeroGuia ?? null,
            };
          }

          // Intentos
          this.intento1 = this.toBloqueIntento(intento1);
          this.intento2 = this.toBloqueIntento(intento2);

          // Si nada se pudo cargar, muestra error genérico
          const hayAlgo =
            !!this.intento1.fecha ||
            !!this.intento2.fecha ||
            !!this.devolucion.fecha;
          if (!hayAlgo)
            this.error =
              'No fue posible obtener la información de intentos/devolución.';

          this.cargando = false;
        },
        error: (e) => {
          this.error = 'Error al cargar la información.';
          this.cargando = false;
          console.error('[DevueltoRemitente] Error servicio:', e);
        },
      });
  }

  verImagen(){
    this.mostrarImanges = !this.mostrarImanges;
  }

  /** Adaptador DTO -> ViewModel (y formateo) */
  private toBloqueIntento(i: ResultadoIntentoEntrega | null): BloqueIntento {
    const iso = i?.fechaIntento ?? null;
    return {
      fecha: this.formatearFecha(iso),
      motivo: i?.motivoIntento ?? null,
      hora: this.formatearHora(iso),
    };
  }

  private formatearFecha(iso?: string | null): string | null {
    if (!iso) return null;
    return this.date.transform(iso, 'dd/MM/yy');
  }

  private formatearHora(iso?: string | null): string | null {
    if (!iso) return null;
    const raw = this.date.transform(iso, 'hh:mm a', 'es-CO'); // 09:46 AM
    if (!raw) return null;
    const ampm = raw.endsWith('AM') ? 'a.m.' : raw.endsWith('PM') ? 'p.m.' : '';
    const hhmm = raw.replace(/ (AM|PM)$/i, '');
    return `${hhmm} ${ampm}`;
  }
}
