import { Route } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation';

export const appRoutes: Route[] = [
  {
    path: 'validacion', // ruta en la shell
    loadChildren: () =>
      loadRemoteModule('MF_ValidacionID', './Module') // './Module' es lo que expusiste en el MFE
        .then(m => m.RemoteEntryModule) // nombre del módulo expuesto en el MFE
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'validacion'
  }
];
