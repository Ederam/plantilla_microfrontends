// HistorialDetallado.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistorialDetallado } from './HistorialDetallado';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ConsultarHistoricoService } from '../../Services/consultarHistorico.service';
import { ConsultarGuiasService } from '../../Services/Consultar-guias.service';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

// Mock para html2canvas
const mockHtml2Canvas = jasmine.createSpy('html2canvas').and.returnValue(
  Promise.resolve({
    width: 800,
    height: 600,
    toDataURL: jasmine.createSpy('toDataURL').and.returnValue('data:image/png;base64,test')
  })
);

// Mock para PDFDocument
const mockPDFDocument = {
  load: jasmine.createSpy('load').and.returnValue(Promise.resolve({
    getPages: jasmine.createSpy('getPages').and.returnValue([])
  })),
  create: jasmine.createSpy('create').and.returnValue(Promise.resolve({
    copyPages: jasmine.createSpy('copyPages').and.returnValue(Promise.resolve([{
      getWidth: jasmine.createSpy('getWidth').and.returnValue(595),
      getHeight: jasmine.createSpy('getHeight').and.returnValue(842),
      drawImage: jasmine.createSpy('drawImage')
    }])),
    embedPng: jasmine.createSpy('embedPng').and.returnValue(Promise.resolve({})),
    addPage: jasmine.createSpy('addPage'),
    save: jasmine.createSpy('save').and.returnValue(Promise.resolve(new Uint8Array()))
  }))
};

describe('HistorialDetallado', () => {
  let fixture: ComponentFixture<HistorialDetallado>;
  let component: HistorialDetallado;
  
  let mockBus: any;
  let mockHistoricoService: any;
  let mockGuiasService: any;

  const originalLocation = window.location;

  beforeAll(() => {
    // Mock para window.location
    delete (window as any).location;
    (window as any).location = {
      ...originalLocation,
      href: 'http://localhost/',
      search: '',
      assign: jasmine.createSpy('assign'),
    };

    // Mock para módulos externos
    (window as any).html2canvas = mockHtml2Canvas;
    (window as any).PDFDocument = mockPDFDocument;

    // Mock para document.getElementById
    spyOn(document, 'getElementById').and.returnValue({
      children: [
        { 
          scrollHeight: 500, 
          cloneNode: jasmine.createSpy('cloneNode').and.returnValue({
            style: {}
          })
        },
        { 
          scrollHeight: 400, 
          cloneNode: jasmine.createSpy('cloneNode').and.returnValue({
            style: {}
          })
        }
      ]
    } as any);

    // Mock para document.createElement
    const originalCreateElement = document.createElement.bind(document);
    spyOn(document, 'createElement').and.callFake((tagName: string) => {
      if (tagName === 'div') {
        return {
          style: {},
          appendChild: jasmine.createSpy('appendChild'),
          remove: jasmine.createSpy('remove')
        } as any;
      }
      if (tagName === 'a') {
        return {
          href: '',
          download: '',
          click: jasmine.createSpy('click')
        } as any;
      }
      return originalCreateElement(tagName);
    });

    // Mock para document.body.appendChild
    spyOn(document.body, 'appendChild').and.stub();

    // Mock para URL.createObjectURL
    spyOn(URL, 'createObjectURL').and.returnValue('blob:url');

    // Mock para requestAnimationFrame
    spyOn(window, 'requestAnimationFrame').and.callFake((callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });

    // Mock para atob
    spyOn(window, 'atob').and.returnValue('test');
  });

  afterAll(() => {
    (window as any).location = originalLocation;
  });

  beforeEach(async () => {
    // Crear mocks de servicios
    mockBus = {
      handle: jasmine.createSpy('handle'),
      request: jasmine.createSpy('request').and.returnValue(Promise.resolve({}))
    };

    mockHistoricoService = {
      ConsultarHistorico: jasmine.createSpy('ConsultarHistorico').and.returnValue(of({
        operacionExitosa: true,
        resultado: { historialAgrupadoPorDia: [] }
      }))
    };

    mockGuiasService = {
      ConsultarGuias: jasmine.createSpy('ConsultarGuias').and.returnValue(of({
        operacionExitosa: true,
        resultado: { guid: '123' }
      }))
    };

    await TestBed.configureTestingModule({
      imports: [
        HistorialDetallado,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [
        { provide: MessageBusService, useValue: mockBus },
        { provide: ConsultarHistoricoService, useValue: mockHistoricoService },
        { provide: ConsultarGuiasService, useValue: mockGuiasService },
      ],
    })
      .overrideComponent(HistorialDetallado, { 
        set: { template: '<div id="historialDetallado"></div>' } 
      })
      .compileComponents();

    fixture = TestBed.createComponent(HistorialDetallado);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should register message bus handler', () => {
      fixture.detectChanges();

      expect(mockBus.handle).toHaveBeenCalledWith(
        'MF_HistorialDetallado:BuscarHistorial',
        jasmine.any(Function)
      );
    });

    it('should call obtenerHistorico when handler is invoked', async () => {
      (window as any).location.search = '?emp=EMP-123';
      spyOn(component, 'obtenerHistorico');

      fixture.detectChanges();

      // Obtener el handler registrado
      const handler = mockBus.handle.calls.mostRecent().args[1];
      
      // Ejecutar el handler
      await handler({ data: { guia: 'GUIA-456' } });

      expect(component.obtenerHistorico).toHaveBeenCalledWith('EMP-123', 'GUIA-456');
    });
  });

  describe('obtenerHistorico', () => {
    it('should reset historico and call service', () => {
      component.historico = ['existing'];

      component.obtenerHistorico('guid-123', 'guia-456');

      expect(component.historico).toEqual([]);
      expect(mockHistoricoService.ConsultarHistorico).toHaveBeenCalledWith('guid-123', 'guia-456');
    });

    it('should assign historico when operacionExitosa is true', () => {
      const mockData = {
        operacionExitosa: true,
        resultado: { 
          historialAgrupadoPorDia: [
            { dia: '2024-01-01', eventos: [] },
            { dia: '2024-01-02', eventos: [] }
          ] 
        },
      };
      mockHistoricoService.ConsultarHistorico.and.returnValue(of(mockData));

      component.obtenerHistorico('guid-123', 'guia-456');

      expect(component.historico).toEqual([
        { dia: '2024-01-01', eventos: [] },
        { dia: '2024-01-02', eventos: [] }
      ]);
    });

    it('should not assign historico when operacionExitosa is false', () => {
      mockHistoricoService.ConsultarHistorico.and.returnValue(
        of({ operacionExitosa: false })
      );

      component.obtenerHistorico('guid-123', 'guia-456');

      expect(component.historico).toEqual([]);
    });
  });

  describe('cerrar', () => {
    it('should call bus.request with correct parameters', async () => {
      await component.cerrar();

      expect(mockBus.request).toHaveBeenCalledWith(
        'MF_OrquestadorPrincipal:accionadorMF',
        { accion: '', data: {} }
      );
    });
  });

  describe('buscarGuia', () => {
    it('should call ConsultarGuias service and process response', () => {
      const mockResponse = { 
        operacionExitosa: true, 
        resultado: { guid: '123' } 
      };
      mockGuiasService.ConsultarGuias.and.returnValue(of(mockResponse));
      spyOn<any>(component, 'procesarRespuesta');

      component.buscarGuia('GUIA-123');

      expect(mockGuiasService.ConsultarGuias).toHaveBeenCalledWith('GUIA-123');
      expect((component as any).procesarRespuesta).toHaveBeenCalledWith(mockResponse);
    });

    it('should handle error in service call', () => {
      mockGuiasService.ConsultarGuias.and.throwError('Service error');
      spyOn<any>(component, 'procesarRespuesta');

      expect(() => component.buscarGuia('GUIA-123')).not.toThrow();
      expect((component as any).procesarRespuesta).not.toHaveBeenCalled();
    });
  });

  describe('procesarRespuesta', () => {
    beforeEach(() => {
      ((window as any).location.assign as jasmine.Spy).calls.reset();
    });

    it('should not redirect when operacionExitosa is false', () => {
      (component as any).procesarRespuesta({ operacionExitosa: false });

      expect(window.location.assign).not.toHaveBeenCalled();
    });

    it('should not redirect when response is null or undefined', () => {
      (component as any).procesarRespuesta(null);
      (component as any).procesarRespuesta(undefined);

      expect(window.location.assign).not.toHaveBeenCalled();
    });

    it('should redirect when operacionExitosa is true', () => {
      const mockResponse = {
        operacionExitosa: true,
        resultado: { guid: 'abc-123' }
      };

      (component as any).procesarRespuesta(mockResponse);

      expect(window.location.assign).toHaveBeenCalledWith(
        jasmine.stringMatching(/\?emp=abc-123$/)
      );
    });
  });

  describe('descargar', () => {
    it('should return early if container element is not found', async () => {
      (document.getElementById as jasmine.Spy).and.returnValue(null);

      await component.descargar();

      expect(mockHtml2Canvas).not.toHaveBeenCalled();
    });

    it('should process PDF generation when container is found', async () => {
      await component.descargar();

      expect(document.getElementById).toHaveBeenCalledWith('historialDetallado');
      expect(mockPDFDocument.create).toHaveBeenCalled();
      expect(mockHtml2Canvas).toHaveBeenCalled();
    });

    it('should create download link and trigger download', async () => {
      const mockLink = {
        href: '',
        download: '',
        click: jasmine.createSpy('click')
      };
      (document.createElement as jasmine.Spy).and.returnValue(mockLink);

      await component.descargar();

      expect(mockLink.download).toBe('Histórico sigue tu envío.pdf');
      expect(mockLink.click).toHaveBeenCalled();
    });

    it('should handle multiple sections and create groups', async () => {
      const mockContainer = {
        children: [
          { scrollHeight: 600, cloneNode: jasmine.createSpy('cloneNode').and.returnValue({ style: {} }) },
          { scrollHeight: 600, cloneNode: jasmine.createSpy('cloneNode').and.returnValue({ style: {} }) },
          { scrollHeight: 600, cloneNode: jasmine.createSpy('cloneNode').and.returnValue({ style: {} }) }
        ]
      };
      (document.getElementById as jasmine.Spy).and.returnValue(mockContainer);

      await component.descargar();

      // Should be called multiple times for different groups
      expect(mockHtml2Canvas).toHaveBeenCalled();
      expect(mockPDFDocument.create).toHaveBeenCalled();
    });
  });

  describe('Integration tests', () => {
    it('should handle complete workflow from ngOnInit to obtenerHistorico', async () => {
      (window as any).location.search = '?emp=INTEGRATION-TEST';
      const mockData = {
        operacionExitosa: true,
        resultado: { 
          historialAgrupadoPorDia: [{ dia: '2024-01-01', eventos: ['evento1'] }] 
        },
      };
      mockHistoricoService.ConsultarHistorico.and.returnValue(of(mockData));

      fixture.detectChanges();

      // Simular la llamada del handler
      const handler = mockBus.handle.calls.mostRecent().args[1];
      await handler({ data: { guia: 'INTEGRATION-GUIA' } });

      expect(component.historico).toEqual([{ dia: '2024-01-01', eventos: ['evento1'] }]);
      expect(mockHistoricoService.ConsultarHistorico).toHaveBeenCalledWith('INTEGRATION-TEST', 'INTEGRATION-GUIA');
    });

    it('should handle search and redirect workflow', () => {
      const mockResponse = { 
        operacionExitosa: true, 
        resultado: { guid: 'WORKFLOW-GUID' } 
      };
      mockGuiasService.ConsultarGuias.and.returnValue(of(mockResponse));

      component.buscarGuia('WORKFLOW-GUIA');

      expect(mockGuiasService.ConsultarGuias).toHaveBeenCalledWith('WORKFLOW-GUIA');
      expect(window.location.assign).toHaveBeenCalledWith(
        jasmine.stringMatching(/\?emp=WORKFLOW-GUID$/)
      );
    });
  });
});