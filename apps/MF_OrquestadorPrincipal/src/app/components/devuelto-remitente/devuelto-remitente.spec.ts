// 📄 devuelto-remitente.spec.ts
import { Component, DebugElement } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DevueltoRemitente } from './devuelto-remitente';

describe('DevueltoRemitente (standalone)', () => {
  let fixture: ComponentFixture<DevueltoRemitente>;
  let component: DevueltoRemitente;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevueltoRemitente],
    })
      // Evita depender del archivo HTML real
      .overrideComponent(DevueltoRemitente, { set: { template: '' } })
      .compileComponents();

    fixture = TestBed.createComponent(DevueltoRemitente);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crearse', () => {
    expect(component).toBeTruthy();
  });

  it('debe tener los valores por defecto de los @Input', () => {
    expect(component.intento1).toEqual({
      fecha: '17/02/24',
      motivo:
        'Intentamos entregar pero en esa dirección no conocen al destinatario.',
      hora: '08:04 a.m.',
    });

    expect(component.intento2).toEqual({
      fecha: '18/02/24',
      motivo: 'El destinatario no quiso recibir el paquete.',
      hora: '09:46 a.m.',
    });

    expect(component.devolucion).toEqual({
      fecha: '20/02/24',
      hora: '06:00 p.m.',
      guia: '3000216370550',
    });

    expect(component.evidenciaUrl).toBe(
      '/assets/imagenes/entrega-fallida.png'
    );
  });

  it('debe aceptar asignación directa de inputs (sin template host)', () => {
    const nuevo1 = {
      fecha: '01/01/26',
      motivo: 'Dirección cerrada.',
      hora: '07:00 a.m.',
    };
    const nuevo2 = {
      fecha: '02/01/26',
      motivo: 'Ausente.',
      hora: '05:30 p.m.',
    };
    const nuevaDev = { fecha: '05/01/26', hora: '10:10 a.m.', guia: 'X-1' };
    const nuevaUrl = '/mock/url.png';

    component.intento1 = nuevo1 as any;
    component.intento2 = nuevo2 as any;
    component.devolucion = nuevaDev as any;
    component.evidenciaUrl = nuevaUrl;
    fixture.detectChanges();

    expect(component.intento1).toEqual(nuevo1);
    expect(component.intento2).toEqual(nuevo2);
    expect(component.devolucion).toEqual(nuevaDev);
    expect(component.evidenciaUrl).toBe(nuevaUrl);
  });
});


// ====== Pruebas con un componente host que bindea @Input ======

@Component({
  standalone: true,
  imports: [DevueltoRemitente],
  template: `
    <mi-org-devuelto-remitente
      [intento1]="i1"
      [intento2]="i2"
      [devolucion]="dev"
      [evidenciaUrl]="url">
    </mi-org-devuelto-remitente>
  `,
})
class HostAllInputsComponent {
  i1 = { fecha: '10/10/25', motivo: 'Prueba 1', hora: '08:00 a.m.' };
  i2 = { fecha: '11/10/25', motivo: 'Prueba 2', hora: '09:00 a.m.' };
  dev = { fecha: '15/10/25', hora: '06:30 p.m.', guia: 'G-123' };
  url = '/otra/imagen.png';
}

describe('DevueltoRemitente con host (todos los @Input)', () => {
  let fixture: ComponentFixture<HostAllInputsComponent>;
  let host: HostAllInputsComponent;
  let childDe: DebugElement;
  let child: DevueltoRemitente;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostAllInputsComponent],
    })
      // Evita cargar templateUrl real del hijo
      .overrideComponent(DevueltoRemitente, { set: { template: '' } })
      .compileComponents();

    fixture = TestBed.createComponent(HostAllInputsComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();

    childDe = fixture.debugElement.query(By.directive(DevueltoRemitente));
    child = childDe.componentInstance;
  });

  it('debe recibir los @Input desde el host', () => {
    expect(child.intento1).toEqual(host.i1);
    expect(child.intento2).toEqual(host.i2);
    expect(child.devolucion).toEqual(host.dev);
    expect(child.evidenciaUrl).toBe(host.url);
  });

  it('debe reaccionar a cambios posteriores del host', () => {
    host.i1 = { fecha: '01/12/25', motivo: 'Cambio', hora: '10:00 a.m.' };
    host.url = '/cambiada.png';
    fixture.detectChanges();

    expect(child.intento1).toEqual(host.i1);
    expect(child.evidenciaUrl).toBe('/cambiada.png');
  });
});


// ====== Host que solo bindea un @Input para verificar defaults de los demás ======

@Component({
  standalone: true,
  imports: [DevueltoRemitente],
  template: `
    <mi-org-devuelto-remitente [evidenciaUrl]="url"></mi-org-devuelto-remitente>
  `,
})
class HostPartialInputsComponent {
  url = '/solo/esta.png';
}

describe('DevueltoRemitente con host (parcial @Input)', () => {
  let fixture: ComponentFixture<HostPartialInputsComponent>;
  let child: DevueltoRemitente;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostPartialInputsComponent],
    })
      .overrideComponent(DevueltoRemitente, { set: { template: '' } })
      .compileComponents();

    fixture = TestBed.createComponent(HostPartialInputsComponent);
    fixture.detectChanges();

    const childDe = fixture.debugElement.query(By.directive(DevueltoRemitente));
    child = childDe.componentInstance;
  });

  it('solo evidenciaUrl viene del host; los demás quedan con default', () => {
    expect(child.evidenciaUrl).toBe('/solo/esta.png');

    // defaults siguen
    expect(child.intento1.fecha).toBe('17/02/24');
    expect(child.intento2.hora).toBe('09:46 a.m.');
    expect(child.devolucion.guia).toBe('3000216370550');
  });
});
