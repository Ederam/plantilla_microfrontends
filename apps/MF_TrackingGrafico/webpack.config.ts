import { withModuleFederation } from '@nx/module-federation/angular';
import config from './module-federation.config';
import { Configuration } from 'webpack';

// Aplica la configuración base de Module Federation
const baseConfig = withModuleFederation(config, { dts: false }) as Configuration;

// Agrega soporte para módulos ES (import.meta)
baseConfig.experiments = {
  ...(baseConfig.experiments || {}),
  outputModule: true
};

baseConfig.output = {
  ...baseConfig.output,
  module: true,
  environment: {
    ...(baseConfig.output?.environment || {}),
    module: true
  }
};

export default baseConfig;
