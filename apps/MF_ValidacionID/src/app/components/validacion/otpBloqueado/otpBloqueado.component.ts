import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-otp-bloqueado',
  templateUrl: './otpBloqueado.component.html',
})
export class OtpBloqueadoComponent {
  router = inject(Router);

  aceptar() {
    // Redirige a inicio, login o como necesites
    this.router.navigate(['/validacion/ingresoOtp']);
  }
}
