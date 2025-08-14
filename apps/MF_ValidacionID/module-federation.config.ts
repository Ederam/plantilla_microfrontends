import { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  name: 'MF_ValidacionID',
  exposes: {
    './Routes': 'apps/MF_ValidacionID/src/app/remote-entry/entry.routes.ts',
    './Config': 'apps/MF_ValidacionID/public/config.json',
  },
};

/**
 * Nx requires a default export of the config to allow correct resolution of the module federation graph.
 **/
export default config;
