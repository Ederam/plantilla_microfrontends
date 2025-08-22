import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';
import { appRoutes } from './app/app.routes';

// Construir la URL al config.json del propio MFE
const configUrl = new URL('../public/config.json', import.meta.url).href;
fetch(configUrl)
  .then(r => r.json())
  .then(cfg => {
    (window as any).GLOBAL_CONFIG = cfg;
    return bootstrapApplication(AppComponent, {
      providers: [provideRouter(appRoutes)],
    });
  })
  .catch(err => {
    console.error('Error cargando config del MFE', err);

    return bootstrapApplication(AppComponent, {
      providers: [provideRouter(appRoutes)],
    });
  });
