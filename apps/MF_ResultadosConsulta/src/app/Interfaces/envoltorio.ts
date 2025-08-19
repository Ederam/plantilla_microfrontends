import { HttpStatusCode } from "@angular/common/http";

export interface envoltorio<T>{
    operacionExitosa:boolean,
    mensaje:string,
    errores:Array<string>,
    resultado:T,
    statusCode:HttpStatusCode
}