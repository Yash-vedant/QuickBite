import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

import { NgClass } from '@angular/common';

import { MatIconModule } from '@angular/material/icon';

import {
  Restaurant
} from '../../../core/models/restaurant.model';

@Component({
  selector: 'app-restaurant-card',
  standalone: true,
  imports: [
    NgClass,
    MatIconModule
  ],
  templateUrl:
    './restaurant-card.component.html',
  styleUrl:
    './restaurant-card.component.css',
  changeDetection:
    ChangeDetectionStrategy.OnPush
})
export class RestaurantCardComponent {

  @Input({ required: true })
  restaurant!: Restaurant;

  @Output()
  viewMenu =
    new EventEmitter<Restaurant>();

  get imageUrl(): string {

    return this.restaurant.imageUrl?.trim()
      || '/assets/images/restaurants/restaurant-08.jpg.jpg';
  }

  get locationLabel(): string {

    return [
      this.restaurant.city,
      this.restaurant.state
    ]
      .filter(Boolean)
      .join(', ') || 'Local';
  }

  get statusLabel(): string {

    switch (this.restaurant.status) {
      case 'ACTIVE':
        return 'Open';

      case 'PENDING':
        return 'Pending';

      case 'INACTIVE':
        return 'Currently unavailable';

      case 'BLOCKED':
        return 'Unavailable';

      default:
        return 'Unknown';
    }
  }

  get isAvailable(): boolean {

    return this.restaurant.status === 'ACTIVE';
  }

  onViewMenu(): void {

    this.viewMenu.emit(
      this.restaurant
    );
  }
}