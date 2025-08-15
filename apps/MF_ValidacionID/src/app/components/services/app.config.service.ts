import { Injectable } from "@angular/core";

@Injectable({ providedIn: 'root' })
export class AppConfigService {
  private config: any;

  constructor() {        
    // 1️⃣ Primero intenta leer la config inyectada por la shell
    if ((window as any).MFE_VALIDACION_CONFIG) {
      this.config = (window as any).MFE_VALIDACION_CONFIG;
    }

    // 2️⃣ Escuchar por si la shell dispara evento (opcional)
    document.addEventListener('config-lista', (event: any) => {
      this.config = event.detail;
    }); 
  }

  // 3️⃣ Getter para acceder al secreto
  get secretoValidacion() {
    return this.config?.secretoValidacion || '';
  }

  // 4️⃣ Saber si ya está cargada la config
  get estaConfigCargada() {
    return !!this.secretoValidacion;
  }
}
