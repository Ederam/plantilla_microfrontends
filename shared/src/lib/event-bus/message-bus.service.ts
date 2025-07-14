import { Injectable } from '@angular/core';
import { filter, map, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MessageBusService {
  private event$ = new Subject<{ type: string; payload?: any }>();

  emit(eventType: string, payload?: any) {
    this.event$.next({ type: eventType, payload });
  }

  on(eventType: string) {
    return this.event$.asObservable().pipe(
      filter((event) => event.type === eventType),
      map((event) => event.payload)
    );
  }
}
