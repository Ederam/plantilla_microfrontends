import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mi-org-reclamo-oficina',
  imports: [CommonModule],
  templateUrl: './reclamo-oficina.html',
  styleUrl: './reclamo-oficina.scss'
})
export class ReclamoOficina implements OnInit {
  @Input() guia = 'guia de prueba';
  @Input() fechaReclamo = ' fecha de prueba';
  mostrarImanges = false;
  
  evidenciaUrl = 'assets/img/foto-evidencia.png'; // Usa una imagen de prueba o real
  motivo = 'Intentamos entregar pero en esa dirección no conocen al destinatario.';
  hora = '08:04 a.m.';
  fecha = '17/02/24';

  ngOnInit(): void {
    // You can perform any initialization logic here if needed.
    // For now, we'll just log the input values for debugging.
    console.log('Guía: en entrega fallida', this.guia);
    console.log('Fecha de intento:', this.fechaReclamo);
  }

verImagen(){
  this.mostrarImanges = !this.mostrarImanges;
}


}
