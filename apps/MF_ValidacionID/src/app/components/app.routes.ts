import { Routes } from '@angular/router';
import { ShellComponent } from './shell/shell.component';
import { SeleccionActorComponent } from './validacion/seleccionActor/seleccionActor.component';
import { SeleccionMedioComponent } from './validacion/seleccionMedio/seleccionMedio.component';
import { IngresoOtpComponent } from './validacion/ingresoOtp/ingresoOtp.component';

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
