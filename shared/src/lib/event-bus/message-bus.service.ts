import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';

interface MessageEvent<T = any> {
  type: string;
  payload: T;
}

@Injectable({ providedIn: 'root' })
export class MessageBusService {
  private registeredHandlers = new Set<string>();

  private channel$ = new Subject<MessageEvent>();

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

  request<TRes>(type: string, data: object | object[]): Promise<TRes> {
    const requestId = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}`;

    return new Promise<TRes>((resolve) => {
      this.on<any>(
        type,
        (res) => res.requestId === requestId && res.__isResponse === true
      )
        .pipe(take(1))
        .subscribe((res) => resolve(res.data as TRes));

      this.emit(type, {
        ...data,
        requestId,
        __isRequest: true,
      });
    });
  }

  // handle<TRes = any>(
  //   type: string,
  //   handler: (req: object | object[]) => TRes | Promise<TRes>
  // ): void {
  //   this.on<{ requestId: string } & any>(
  //     type,
  //     (payload) => (payload as any).__isRequest === true
  //   ).subscribe(async (payload) => {
  //     const responseData = await handler(payload);

  //     this.emit(type, {
  //       requestId: payload.requestId,
  //       __isResponse: true,
  //       data: responseData,
  //     });
  //   });
  // }
  handle<TRes = any>(
    type: string,
    handler: (req: object | object[]) => TRes | Promise<TRes>
  ): void {
    if (
      this.registeredHandlers.has(type) &&
      type !== 'MF_TrackingGrafico:guiaConsultar'
    )
      return; /*Se pone el MF del tracking para que si pueda tener mas de una vez el evento ya que se necesita para el responsive*/
    this.registeredHandlers.add(type);

    this.on<{ requestId: string } & any>(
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
  }
}
