import { HttpStatusCode } from "@angular/common/http";

export interface envoltorio{
    operacionExitosa:boolean,
    mensaje:string,
    errores:Array<string>,
    resultado:string,
    statusCode:HttpStatusCode
}