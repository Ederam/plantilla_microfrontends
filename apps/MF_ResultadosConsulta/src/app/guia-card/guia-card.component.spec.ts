import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuiaCardComponent } from './guia-card.component';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ConsultarGuiasDetalleService } from '../services/consultar-guias-detalle-service';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

describe('GuiaCardComponent', () => {
  let component: GuiaCardComponent;
  let fixture: ComponentFixture<GuiaCardComponent>;

  const busMock = {
    handle: jest.fn(),
    request: jest.fn().mockResolvedValue({}),
  };

  const consultarGuiasDetalleServiceMock = {
    getGuiasDetalle: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuiaCardComponent],
      providers: [
        { provide: MessageBusService, useValue: busMock },
        { provide: ConsultarGuiasDetalleService, useValue: consultarGuiasDetalleServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GuiaCardComponent);
    component = fixture.componentInstance;
    jest.clearAllMocks();
  });

  it('debe registrar el handler en ngOnInit y ejecutarlo', async () => {
    const handlerMock = jest.fn();
    busMock.handle.mockImplementation((_evt, cb) => {
      handlerMock.mockImplementation(cb);
    });

    consultarGuiasDetalleServiceMock.getGuiasDetalle.mockReturnValue(of({ resultado: { guia: {} } }));

    component.ngOnInit();

    // Simular llamada del handler
    const payload = { data: { guia: '123', guid: 'abc', accion: 'test', actor: 'Remitente' } };
    await handlerMock(payload);

    expect(busMock.handle).toHaveBeenCalledWith(
      'MF_OrquestadorPrincipal:mostrarDatosPosValidacion',
      expect.any(Function)
    );
    expect(consultarGuiasDetalleServiceMock.getGuiasDetalle).toHaveBeenCalled();
  });

  it('accionGuia debe llamar validarOtp si accionF=1', async () => {
    const spyValidarOtp = jest.spyOn<any, any>(component as any, 'validarOtp').mockResolvedValue(undefined);
    await component.accionGuia(1, 'guia1');
    expect(spyValidarOtp).toHaveBeenCalled();
  });

  it('accionGuia debe llamar consultarDetalleGuia si accionF=2', async () => {
    const spyConsultar = jest.spyOn<any, any>(component as any, 'consultarDetalleGuia').mockResolvedValue(undefined);
    await component.accionGuia(2, 'guia2');
    expect(spyConsultar).toHaveBeenCalled();
  });

  it('consultarDetalleGuia debe actualizar guia y llamar llamadoAccionadorMF', async () => {
    const spyAccionador = jest.spyOn<any, any>(component as any, 'llamadoAccionadorMF').mockResolvedValue(undefined);

    const detalleMock = {
      resultado: {
        guia: {
          direccionRemitente: 'dirR',
          nombreRemitente: 'nomR',
          direccionDestinatario: 'dirD',
          nombreDestinatario: 'nomD',
        },
      },
    };

    consultarGuiasDetalleServiceMock.getGuiasDetalle.mockReturnValue(of(detalleMock));

    await (component as any).consultarDetalleGuia({
      guia: 'g1',
      guid: 'guid1',
      accion: 'accionX',
      actor: 'Remitente',
    });

    expect(component.guia.origen.direccionRemitente).toBe('dirR');
    expect(component.guia.destino.nombreDestinatario).toBe('nomD');
    expect(spyAccionador).toHaveBeenCalled();
  });

  it('consultarDetalleGuia debe llamar validarOtp si error 401', async () => {
    consultarGuiasDetalleServiceMock.getGuiasDetalle.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 401 }))
    );
    const spyValidarOtp = jest.spyOn<any, any>(component as any, 'validarOtp').mockResolvedValue(undefined);

    await (component as any).consultarDetalleGuia({
      guia: 'g1',
      guid: 'guid1',
      accion: 'accionX',
      actor: 'Remitente',
    });

    expect(spyValidarOtp).toHaveBeenCalled();
  });

  it('consultarDetalleGuia debe manejar error inesperado', async () => {
    const error = new Error('boom');
    consultarGuiasDetalleServiceMock.getGuiasDetalle.mockReturnValue(throwError(() => error));
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {
      // Intentionally empty for test
    });
    await (component as any).consultarDetalleGuia({
      guia: 'g1',
      guid: 'guid1',
      accion: 'accionX',
      actor: 'Remitente',
    });
    expect(consoleSpy).toHaveBeenCalledWith('[GuiaCard] Error inesperado:', error);
    consoleSpy.mockRestore();
  });

  it('validarOtp debe enviar request con datos correctos', async () => {
    await (component as any).validarOtp({ guia: 'g', guid: 'id', accion: 'act' });
    expect(busMock.request).toHaveBeenCalledWith(
      'MF_OrquestadorPrincipal:accionadorMF',
      expect.objectContaining({
        accion: 'MF_ValidacionID:validEstGuia',
        data: { guia: 'g', guid: 'id', accion: 'act' },
      })
    );
  });

  it('llamadoAccionadorMF debe enviar request con datos correctos', async () => {
    await (component as any).llamadoAccionadorMF({
      guia: 'g',
      guid: 'id',
      accion: 'accionX',
      actor: 'Remitente',
    });
    expect(busMock.request).toHaveBeenCalledWith(
      'MF_OrquestadorPrincipal:accionadorMF',
      expect.objectContaining({
        accion: 'accionX:recibirGuia',
        actor: 'Remitente',
      })
    );
  });
});
