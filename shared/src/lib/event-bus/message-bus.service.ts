import { Injectable } from '@angular/core';
import { filter, map, Observable, Subject, Subscription, take } from 'rxjs';
interface BusEvent<T = any> {
  type: string;
  payload: T;
}

@Injectable({ providedIn: 'root' })
export class MessageBusService {
  private registeredHandlers = new Map<string, Subscription>();
  private channel$ = new Subject<BusEvent>();

  emit<T = any>(type: string, payload: T): void {
    this.channel$.next({ type, payload });
  }

  on<T = any>(
    type: string,
    filterFn: (payload: T) => boolean = () => true
  ): Observable<T> {        
    return this.channel$.asObservable().pipe(
      filter((event) => event.type === type && filterFn(event.payload)),
      map((event) => event.payload)
    );
  }

  // request<TRes>(type: string, data: object | object[], timeoutMs = 3000): Promise<TRes> {
  //   const requestId = `${Date.now()}-${Math.random().toString(36).substring(2)}`;

  //   // return new Promise<TRes>((resolve, reject) => {

  //    return new Promise<TRes>((resolve) => {
  //     this.on<any>(
  //       type,
  //       (res) => res.requestId === requestId && res.__isResponse === true
  //     )
  //       .pipe(take(1))
  //       .subscribe((res) => resolve(res.data as TRes));

  //     this.emit(type, {
  //       ...data,
  //       requestId,
  //       __isRequest: true,
  //     });
  //   });

  // }

  // request<TRes>(
  //   type: string,
  //   data: object | object[],
  //   timeoutMs = 3000
  // ): Promise<TRes> {
  //   const requestId = `${Date.now()}-${Math.random()
  //     .toString(36)
  //     .substring(2)}`;
  //   console.debug(`[bus →] ${type}`, { ...data, requestId });

  //   return new Promise<TRes>((resolve, reject) => {
  //     const sub = this.on<any>(
  //       type,
  //       (res) => res.requestId === requestId && res.__isResponse === true
  //     )
  //       .pipe(take(1))
  //       .subscribe({
  //         next: (res) => {
  //           console.debug(`[bus ←] ${type}`, res);
  //           resolve(res.data as TRes);
  //         },
  //         error: (err) => {
  //           console.error(`[bus ✖] ${type}`, err);
  //           reject(err);
  //         },
  //       });

  //     const to = setTimeout(() => {
  //       sub.unsubscribe();
  //       const err = new Error(
  //         `Timeout en "${type}" tras ${timeoutMs}ms (requestId=${requestId})`
  //       );
  //       // console.error(`[bus ⏱] ${type}`, err);
  //       reject(err);
  //     }, timeoutMs);

  //     this.emit(type, {
  //       ...data,
  //       requestId,
  //       __isRequest: true,
  //     });
  //   });
  // }

  request<TRes>(
    type: string,
    data: object | object[],
    timeoutMs = 3000
  ): Promise<TRes> {    
    const requestId = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}`;
    console.debug(`[bus →] ${type}`, { ...data, requestId });

    return new Promise<TRes>((resolve, reject) => {
      const sub = this.on<any>(
        type,
        (res) => res.requestId === requestId && res.__isResponse === true
      )
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            console.debug(`[bus ←] ${type}`, res);
            resolve(res.data as TRes);
          },
          error: (err) => {
            console.error(`[bus ✖] ${type}`, err);
            reject(err);
          },
        });

      const to = setTimeout(() => {
        sub.unsubscribe();
        const err = new Error(
          `Timeout en "${type}" tras ${timeoutMs}ms (requestId=${requestId})`
        );
        console.error(`[bus ⏱] ${type}`, err);
        reject(err);
      }, timeoutMs);

      this.emit(type, {
        ...data,
        requestId,
        __isRequest: true,
      });
    });
  }

  handle<TRes = any>(
    type: string,
    handler: (req: object | object[]) => TRes | Promise<TRes>
  ): void {
    // Eliminar suscripción previa si existe
    if (this.registeredHandlers.has(type)) {
      this.registeredHandlers.get(type)!.unsubscribe();
      this.registeredHandlers.delete(type);
    }

    const sub = this.on<{ requestId: string } & any>(
      type,
      (payload) => (payload as any).__isRequest === true
    ).subscribe(async (payload) => {
      const responseData = await handler(payload);

      this.emit(type, {
        requestId: payload.requestId,
        __isResponse: true,
        data: responseData,
      });
    });

    this.registeredHandlers.set(type, sub);
  }

  unhandle(type: string): void {
    if (this.registeredHandlers.has(type)) {
      this.registeredHandlers.get(type)!.unsubscribe();
      this.registeredHandlers.delete(type);
    }
  }
}
