import { Component, OnInit } from '@angular/core';
import {CommonModule, Location} from '@angular/common';
import { RouterOutlet } from '@angular/router';
// import { Alertas } from './components/alertas';


@Component({
  imports: [CommonModule,RouterOutlet/*, Alertas*/],
  selector: 'miOrg-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App  {
 
}
