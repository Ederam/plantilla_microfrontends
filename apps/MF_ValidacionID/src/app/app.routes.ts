import { Routes } from '@angular/router';
import { Paso1Component } from './components/validacion/seleccionActor/seleccionActor.component';
import { Paso2Component } from './components/validacion/seleccionMedio/seleccionMedio.component';
import { Paso3Component } from './components/validacion/ingresoOtp/ingresoOtp.component';

export const routes: Routes = [
  {
    path: 'validacion',
    children: [
      { path: 'paso1', component: Paso1Component },
      { path: 'paso2', component: Paso2Component },
      { path: 'paso3', component: Paso3Component },
      { path: '', redirectTo: 'paso1', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'validacion/paso1' },
];
