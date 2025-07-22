export class RespuestaDto<T = any> {
  constructor(
    public operacionExitosa : boolean, 
    public mensaje: string,
    public errores: string[] = [] ,
    public resultado: T | null = null
  ) {}
}
