import { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  name: 'MF_OrquestadorPrincipal',
  /**
   * To use a remote that does not exist in your current Nx Workspace
   * You can use the tuple-syntax to define your remote
   *
   * remotes: [['my-external-remote', 'https://nx-angular-remote.netlify.app']]
   *
   * You _may_ need to add a `remotes.d.ts` file to your `src/` folder declaring the external remote for tsc, with the
   * following content:
   *
   * declare module 'my-external-remote';
   *
   */
  remotes: [
    'MF_BusquedaGuias',
    'MF_ResultadosConsulta',
    'MF_TrackingGrafico',
    'MF_HistorialDetallado',
    'MF_GestionCambios',
    ['MF_ValidacionID', 'http://localhost:4207'],
    'MF_EvidenciasNovedades',
    'MF_Mapa'
  ],
};

/**
 * Nx requires a default export of the config to allow correct resolution of the module federation graph.
 **/
export default config;
