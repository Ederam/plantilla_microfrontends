import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { envoltorio } from "../Interfaces/envoltorio";
import { lastValueFrom } from "rxjs";
import { environment } from "../../environments/environment";

@Injectable({
  providedIn: 'root'
})

export class consultarNovedadRutaService {
    private http = inject(HttpClient)

    async getNovedadesRuta(guia:string):Promise<envoltorio>{
        const urlRequest = `${environment.url.baseUrlConsultaTracking}${environment.path.obtenerConsultaTrackingPath}${environment.subPath.novedadesRuta}`;        
        return await lastValueFrom(
            this.http.post<envoltorio>(urlRequest, {"numeroGuia":guia})
        )        
    }
}