import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { BuscarGuiasComponent } from './app/components/BuscarGuias/BuscarGuias';


bootstrapApplication(BuscarGuiasComponent, appConfig).catch((err) => console.error(err));
