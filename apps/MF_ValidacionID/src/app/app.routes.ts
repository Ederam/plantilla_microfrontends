import { Routes } from '@angular/router';
import { Paso1Component } from './components/validacion/paso1/paso1.component';
import { Paso2Component } from './components/validacion/paso2/paso2.component';
import { Paso3Component } from './components/validacion/paso3/paso3.component';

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
