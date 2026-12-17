import { Component } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-restaurant-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,


  ],
  templateUrl: './restaurant-layout.component.html',
  styleUrl: './restaurant-layout.component.css'
})
export class RestaurantLayoutComponent {

  constructor(
    private readonly authService: AuthService
  ) {}

  logout(): void {
    this.authService.logout();
    location.assign('/login');
  }
}