import { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  name: 'MF_BusquedaGuias',
  exposes: {
    './Routes': 'apps/MF_BusquedaGuias/src/app/remote-entry/entry.routes.ts',
   './BarraBusqueda': 'apps/MF_BusquedaGuias/src/app/components/BarraDeBusqueda/BarraBusqueda.routes.ts', // nuevo

  },
};

/**
 * Nx requires a default export of the config to allow correct resolution of the module federation graph.
 **/
export default config;
