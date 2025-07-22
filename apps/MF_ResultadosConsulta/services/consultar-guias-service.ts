import { Injectable } from '@angular/core';
import { environment } from '../src/environments/environment';

@Injectable({
  providedIn: 'root'
})

export class ConsultarGuiasService {
private baseUrl = `${environment.baseUrlConsultaGuias}`;

};
