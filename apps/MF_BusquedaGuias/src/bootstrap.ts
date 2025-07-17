import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { ComunicacionEnvia } from './app/components/comunicacionEnvia';

bootstrapApplication(ComunicacionEnvia, appConfig).catch((err) => console.error(err));
