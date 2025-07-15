import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NxWelcome } from './nx-welcome';
import { TrackingTimeline } from '../components/TrackingTimeline';

@Component({
  imports: [CommonModule, TrackingTimeline],
  standalone: true,
  selector: 'app-remote-entry',
  template: `<app-tracking-timeline></app-tracking-timeline>`,
})
export class RemoteEntry {}
