import {
  Component,
  EventEmitter,
  Input,
  Output,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { MenuItem } from '../../../core/models/menu-item.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-food-card',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './food-card.component.html',
  styleUrl: './food-card.component.css'
})
export class FoodCardComponent {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  @Input({ required: true })
  item!: MenuItem;

  @Input()
  showAddButton = true;

  @Output()
  addToCart = new EventEmitter<MenuItem>();

  get imageUrl(): string {

    return this.item.imageUrl?.trim()
      || '/assets/images/food/chicken-biryani.jpg.jpg';
  }

  get isAvailable(): boolean {
    return Boolean(this.item.available);
  }

  handleAddToCart(): void {

    if (!this.isAvailable) {
      return;
    }

    if (!this.authService.isLoggedIn()) {

      this.router.navigate(['/login']);

      return;
    }

    this.addToCart.emit(this.item);
  }
}