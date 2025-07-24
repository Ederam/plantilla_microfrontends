import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BuscarGuiasComponent } from './BuscarGuias';
import { provideHttpClient } from '@angular/common/http';
import { ConsultarGuiasService } from '../../Service/Consultar-guias.service';
import { of, throwError } from 'rxjs';

describe('BuscarGuiasComponent', () => {
  let component: BuscarGuiasComponent;
  let fixture: ComponentFixture<BuscarGuiasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscarGuiasComponent],
         providers: [ConsultarGuiasService,provideHttpClient()]
    }).compileComponents();

    fixture = TestBed.createComponent(BuscarGuiasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('debería mostrar error si no se ingresa número de guía', () => {
    component.guiasConsulta = ''; // Fuerza el error

    const spy = jest.spyOn(component as any, 'mostrarMensajeError');
    component.buscarGuia();

    expect(spy).toHaveBeenCalledWith(
      'Para continuar debe al menos ingresar un número de guia'
    );
  });

  it('debería mostrar el mensaje de error cuando operacionExitosa es false', () => {
  const mensaje = 'Error de validación';
  const resp = { operacionExitosa: false, mensaje };

  const spy = jest.spyOn(component as any, 'mostrarMensajeError');

  (component as any).procesarRespuesta(resp);

  expect(spy).toHaveBeenCalledWith(mensaje);
});

it('debería mostrar mensaje por defecto si no hay mensaje en respuesta fallida', () => {
  const resp = { operacionExitosa: false };

  const spy = jest.spyOn(component as any, 'mostrarMensajeError');

  (component as any).procesarRespuesta(resp);

  expect(spy).toHaveBeenCalledWith('Ocurrió un error desconocido');
});

it('debería llamar a reset() si el valor está vacío', () => {
  const resetSpy = jest.spyOn(component.messageService, 'reset');

  component.onInputChange('   '); // valor con espacios solamente

  expect(resetSpy).toHaveBeenCalled();
});

it('debería procesar la respuesta del servicio cuando la consulta es exitosa', () => {
  const guia = '123456';
  const mockResponse = { operacionExitosa: true, data: {} };
  const spyProcesar = jest.spyOn(component as any, 'procesarRespuesta');

  // Mock del método del servicio
  const service = TestBed.inject(ConsultarGuiasService);
  jest.spyOn(service, 'ConsultarGuias').mockReturnValue(of(mockResponse));

  component.guiasConsulta = guia;
  component.buscarGuia();

  expect(spyProcesar).toHaveBeenCalledWith(mockResponse);
});

it('debería mostrar un mensaje de error si el servicio falla al buscar la guía', () => {
  // Arrange
  component.guiasConsulta = '123456789';

  const service = TestBed.inject(ConsultarGuiasService);
  jest.spyOn(service, 'ConsultarGuias').mockReturnValue(throwError(() => new Error('Falla de red')));

  const mostrarMensajeErrorSpy = jest.spyOn(component as any, 'mostrarMensajeError');

  // Act
  component.buscarGuia();

  // Assert
  expect(mostrarMensajeErrorSpy).toHaveBeenCalledWith('Error de red: vuelve a intentarlo.');
});



/*Limpiar los mocks*/
afterEach(() => {
  jest.restoreAllMocks();
});

});
