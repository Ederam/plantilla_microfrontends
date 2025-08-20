import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { envoltorio } from "../Interfaces/envoltorio";
import { lastValueFrom } from "rxjs";
import { environment } from "../../environments/environment";
import { novedadesRuta } from "../Interfaces/novedades-ruta";

@Injectable({
  providedIn: 'root'
})

export class consultarNovedadRutaService {
    private http = inject(HttpClient)

    async getNovedadesRuta(guia:string):Promise<envoltorio<Array<novedadesRuta>>>{
        const urlRequest = `${environment.url.baseUrlConsultaTracking}${environment.path.obtenerConsultaTrackingPath}${environment.subPath.novedadesRuta}`;        
        return await lastValueFrom(
            this.http.post<envoltorio<Array<novedadesRuta>>>(urlRequest, {"numeroGuia":guia})
        )        
    }
}