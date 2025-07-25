import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mi-org-entrega-fallida',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './entrega-fallida.html',
  styleUrl: './entrega-fallida.css',
})
export class EntregaFallida implements OnInit {
  @Input() guia = 'guia de prueba';
  @Input() fechaIntento = ' fecha de prueba';

  evidenciaUrl = 'assets/img/foto-evidencia.png'; // Usa una imagen de prueba o real
  motivo = 'Intentamos entregar pero en esa dirección no conocen al destinatario.';
  hora = '08:04 a.m.';
  fecha = '17/02/24';

  constructor() {}
  ngOnInit(): void {
    // You can perform any initialization logic here if needed.
    // For now, we'll just log the input values for debugging.
    console.log('Guía: en entrega reclamo oficina', this.guia);
    console.log('Fecha de intento:', this.fechaIntento);
  }

  // Remove empty ngOnInit since no initialization is required
}
