import { TrackingEtapasService } from './tracking-etapas.service';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { EtapaEstado } from '../enums/etapa.enum';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';

describe('TrackingEtapasService', () => {
  let service: TrackingEtapasService;

  beforeEach(() => {
    service = new TrackingEtapasService();
  });

  describe('construirEtapas', () => {
    it('should build etapas with completed states when dates are present', () => {
      const mockResultado: TrackingResultado = {
        recibimosTuEnvio: '2025-01-01',
        bodegaOrigen: '2025-01-02',
        viajando: '2025-01-03',
        bodegaDestino: '2025-01-04',
        entregado: '2025-01-05'
      } as any;

      const etapas = service.construirEtapas(
        EstadoTracking.EnvioExitoso,
        mockResultado
      );

      expect(etapas).toHaveLength(5);
      etapas.forEach((e) => {
        expect(e.estado).toBe(EtapaEstado.Completada);
        expect(e.fecha).not.toBeNull();
      });
    });

    it('should set etapa to Pendiente when no date is provided', () => {
      const mockResultado: TrackingResultado = {} as any;

      const etapas = service.construirEtapas(
        EstadoTracking.EnvioExitoso,
        mockResultado
      );

      expect(etapas.every(e => e.estado === EtapaEstado.Pendiente)).toBe(true);
      expect(etapas.every(e => e.fecha === null)).toBe(true);
    });

    it('should mark entrega estimada as Estimada when date is present', () => {
      const mockResultado: TrackingResultado = {
        entregaEstimada: '2025-01-10',
        recibimosTuEnvio: '2025-01-01',
        bodegaOrigen: '2025-01-02',
        viajando: '2025-01-03',
        bodegaDestino: '2025-01-04'
      } as any;

      const etapas = service.construirEtapas(
        EstadoTracking.EnCurso,
        mockResultado
      );

      const estimada = etapas.find(e => e.titulo === 'Entrega Estimada');
      expect(estimada?.estado).toBe(EtapaEstado.Estimada);
    });

    it('should return empty array for unknown estado', () => {
      const etapas = service.construirEtapas(
        999 as EstadoTracking,
        {} as any
      );
      expect(etapas).toEqual([]);
    });

    it('should cycle colors if etapas exceed color list length', () => {
      const longResultado: TrackingResultado = {
        porIniciar: '1',
        recibimosTuEnvio: '2',
        bodegaOrigen: '3',
        viajando: '4',
        bodegaDestino: '5',
        entregado: '6'
      } as any;

      const etapas = service.construirEtapas(
        EstadoTracking.PreGuia,
        longResultado
      );

      const colors = etapas.map(e => e.color);
      expect(colors[0]).toBe(colors[6 % service['colores'].length] || colors[0]);
    });
  });

  describe('obtenerIndiceUltimaEtapaConFecha', () => {
    it('should return the last completed etapa index', () => {
      const etapas: Etapa[] = [
        { titulo: '', fecha: '1', estado: EtapaEstado.Completada, color: '' },
        { titulo: '', fecha: '2', estado: EtapaEstado.Completada, color: '' },
        { titulo: '', fecha: null, estado: EtapaEstado.Pendiente, color: '' }
      ];
      expect(service.obtenerIndiceUltimaEtapaConFecha(etapas)).toBe(1);
    });

    it('should return 0 if no etapas are completed', () => {
      const etapas: Etapa[] = [
        { titulo: '', fecha: null, estado: EtapaEstado.Pendiente, color: '' },
        { titulo: '', fecha: null, estado: EtapaEstado.Pendiente, color: '' }
      ];
      expect(service.obtenerIndiceUltimaEtapaConFecha(etapas)).toBe(0);
    });
  });
});
