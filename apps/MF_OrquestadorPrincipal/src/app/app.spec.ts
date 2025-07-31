import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        App, // porque App es standalone
      ],
    }).compileComponents();
  });

  it('debería crear el componente App', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('debería tener una instancia de Router', () => {
    const router = TestBed.inject(Router);
    expect(router).toBeTruthy();
  });
});
