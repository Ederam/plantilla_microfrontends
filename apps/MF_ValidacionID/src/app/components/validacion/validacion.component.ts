import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-validacion',
  standalone: true,
  templateUrl: './validacion.component.html',
  imports: [RouterModule,CommonModule],
  styleUrls: ['./validacion.component.scss']
})
export class ValidacionComponent {}
