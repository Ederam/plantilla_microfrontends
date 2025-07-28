import { App } from './app';
import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./busquedaGuias/busquedaGuias').then((m) => m!.BusquedaGuias),
    children: [
      {
        path: 'MF_BusquedaGuias',
        outlet: 'MF_BusquedaGuias',
        loadChildren: () =>
          import('MF_BusquedaGuias/Routes').then((m) => m!.remoteRoutes),
      },
    ],
  },  

  {
    path: 'principal',
    loadComponent: () =>
      import('./principal/principal').then((m) => m.Principal),
    children: [
      {
        path: 'buscar_guias',
        outlet: 'buscar_guias',
        loadComponent: () =>
          // eslint-disable-next-line @nx/enforce-module-boundaries
          import(
            'apps/MF_BusquedaGuias/src/app/components/BarraDeBusqueda/BarraBusqueda'
          ).then((m) => m.BarraBusquedaComponent),
      },
      {
        path: 'MF_Mapa',
        outlet: 'MF_Mapa',
        loadChildren: () =>
          import('MF_Mapa/Routes').then((m) => m!.remoteRoutes),
      },

      {
        path: 'MF_EvidenciasNovedades',
        outlet: 'MF_EvidenciasNovedades',
        loadChildren: () =>
          import('MF_EvidenciasNovedades/Routes').then((m) => m!.remoteRoutes),
      },
      {
        path: 'MF_ValidacionID',
        outlet: 'MF_ValidacionID',
        loadChildren: () =>
          import('MF_ValidacionID/Routes').then((m) => m!.remoteRoutes),
      },      
      {
        path: 'MF_GestionCambios',
        outlet: 'MF_GestionCambios',
        loadChildren: () =>
          import('MF_GestionCambios/Routes').then((m) => m!.remoteRoutes),
      },
      {
        path: 'MF_HistorialDetallado',
        outlet: 'MF_HistorialDetallado',
        loadChildren: () =>
          import('MF_HistorialDetallado/Routes').then((m) => m!.remoteRoutes),
      },
      {
        path: 'MF_TrackingGrafico',
        outlet: 'MF_TrackingGrafico',
        loadChildren: () =>
          import('MF_TrackingGrafico/Routes').then((m) => m!.remoteRoutes),
      },
      {
        path: 'MF_ResultadosConsulta',
        outlet: 'MF_ResultadosConsulta',
        loadChildren: () =>
          import('MF_ResultadosConsulta/Routes').then((m) => m!.remoteRoutes),
      },
    ],
  },
  {
    path: 'principal-pequeno',
    loadComponent: () =>
      import('./principal_pequeno/principalPequeno').then(
        (m) => m.PrincipalPequeno
      ),
    children: [
      {
        path: 'MF_Mapa',
        outlet: 'MF_Mapa',
        loadChildren: () =>
          import('MF_Mapa/Routes').then((m) => m!.remoteRoutes),
      },
      {
        path: 'MF_EvidenciasNovedades',
        outlet: 'MF_EvidenciasNovedades',
        loadChildren: () =>
          import('MF_EvidenciasNovedades/Routes').then((m) => m!.remoteRoutes),
      },
      {
        path: 'MF_ValidacionID',
        outlet: 'MF_ValidacionID',
        loadChildren: () =>
          import('MF_ValidacionID/Routes').then((m) => m!.remoteRoutes),
      },
      {
        path: 'MF_GestionCambios',
        outlet: 'MF_GestionCambios',
        loadChildren: () =>
          import('MF_GestionCambios/Routes').then((m) => m!.remoteRoutes),
      },
      {
        path: 'MF_HistorialDetallado',
        outlet: 'MF_HistorialDetallado',
        loadChildren: () =>
          import('MF_HistorialDetallado/Routes').then((m) => m!.remoteRoutes),
      },
      {
        path: 'MF_TrackingGrafico',
        outlet: 'MF_TrackingGrafico',
        loadChildren: () =>
          import('MF_TrackingGrafico/Routes').then((m) => m!.remoteRoutes),
      },
      {
        path: 'MF_ResultadosConsulta',
        outlet: 'MF_ResultadosConsulta',
        loadChildren: () =>
          import('MF_ResultadosConsulta/Routes').then((m) => m!.remoteRoutes),
      },
    ],
  },
  {
    path: 'entrega-fallida',
    loadComponent: () =>
      import('./components/entrega-fallida/entrega-fallida').then(
        (m) => m.EntregaFallida
      ),
  },
  {
    path: 'reclamo-oficina',
    loadComponent: () =>
      import('./components/reclamo-oficina/reclamo-oficina').then(
        (m) => m.ReclamoOficina
      ),
  },
];
