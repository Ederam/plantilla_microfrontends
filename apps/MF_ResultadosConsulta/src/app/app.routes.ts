import { Routes } from '@angular/router';
import { ListaGuiasComponent } from './lista-guias/lista-guias.component';

export const routes: Routes = [
{
  path: '',
  loadComponent: () => import('./lista-guias/lista-guias.component').then(m => m.ListaGuiasComponent)
}
];


