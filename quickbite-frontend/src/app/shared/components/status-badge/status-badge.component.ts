import {
  Component,
  Input
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl:
    './status-badge.component.html',
  styleUrl:
    './status-badge.component.css'
})
export class StatusBadgeComponent {

  @Input()
  status = '';

  @Input()
  label?: string;

  @Input()
  size: 'small' | 'medium' = 'medium';

  get displayLabel(): string {

    if (this.label) {
      return this.label;
    }

    if (!this.status) {
      return '';
    }

    return this.status
      .toLowerCase()
      .split('_')
      .map(word =>
        word.charAt(0).toUpperCase() +
        word.slice(1)
      )
      .join(' ');
  }

  get tone():
    'success' |
    'warning' |
    'danger' |
    'info' |
    'neutral' {

    const normalized =
      this.status.toUpperCase();

    if (
      [
        'ACTIVE',
        'AVAILABLE',
        'CONFIRMED',
        'DELIVERED',
        'SUCCESS',
        'RESOLVED',
        'COMPLETED',
        'OPEN'
      ].includes(normalized)
    ) {
      return 'success';
    }

    if (
      [
        'PENDING',
        'PREPARING',
        'PROCESSING',
        'BUSY',
        'IN_PROGRESS',
        'READY_FOR_PICKUP',
        'OUT_FOR_DELIVERY'
      ].includes(normalized)
    ) {
      return 'warning';
    }

    if (
      [
        'CANCELLED',
        'FAILED',
        'BLOCKED',
        'INACTIVE',
        'OUT_OF_STOCK',
        'CLOSED'
      ].includes(normalized)
    ) {
      return 'danger';
    }

    if (
      [
        'PLACED',
        'UNAVAILABLE'
      ].includes(normalized)
    ) {
      return 'info';
    }

    return 'neutral';
  }
}