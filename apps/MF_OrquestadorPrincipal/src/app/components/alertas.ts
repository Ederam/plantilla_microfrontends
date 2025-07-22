import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

type ToastType = 'success' | 'error' | 'info';

@Component({
  selector: 'mi-org-alertas',
  imports: [CommonModule],
  templateUrl: './alertas.html',
  styleUrl: './alertas.css',
})
export class Alertas {
  message = '';
  type: ToastType = 'success';
  visible = false;
  private hideTimeout!: ReturnType<typeof setTimeout>;
   constructor(private bus: MessageBusService) {}

  // ngOnInit() {
  //   this.bus.handle<{ message: string; type: ToastType }, void>(
  //     'mostrar-toast',
  //     async ({ message, type }) => {
  //       this.showToast(message, type);
  //     }
  //   );
  // }

  /**
   * @param text  Texto a mostrar
   * @param type  'success' | 'error' | 'info'
   */
  showToast(text: string, type: ToastType = 'success') {
    this.message = text;
    this.type = type;
    clearTimeout(this.hideTimeout);
    this.visible = true;

    this.hideTimeout = setTimeout(() => {
      this.visible = false;
    }, 3000);
  }
}
