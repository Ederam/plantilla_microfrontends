import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ValidacionComponent } from './components/validacion/validacion.component';


@Component({
  standalone: true,
  imports: [RouterModule, ValidacionComponent],
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent {
  protected title = 'shell';
}
