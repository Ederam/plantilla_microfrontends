import { Routes } from '@angular/router';
import { ShellComponent } from './components/shell/shell.component';
import { SeleccionActorComponent } from './components/validacion/seleccionActor/seleccionActor.component';
import { SeleccionMedioComponent } from './components/validacion/seleccionMedio/seleccionMedio.component';
import { IngresoOtpComponent } from './components/validacion/ingresoOtp/ingresoOtp.component';

export const routes: Routes = [
  {
    path: 'validacion',
    component: ShellComponent,
    children: [
      { path: 'seleccionActor', component: SeleccionActorComponent },
      { path: 'seleccionMedio', component: SeleccionMedioComponent },
      { path: 'ingresoOtp', component: IngresoOtpComponent },
      { path: '', redirectTo: 'seleccionActor', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'validacion/seleccionActor' },
];
