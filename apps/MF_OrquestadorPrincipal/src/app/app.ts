import { Component, OnInit } from '@angular/core';
import {CommonModule, Location} from '@angular/common';
import { RouterOutlet } from '@angular/router';


@Component({
  imports: [CommonModule,RouterOutlet],
  selector: 'miOrg-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App  {
 
}
