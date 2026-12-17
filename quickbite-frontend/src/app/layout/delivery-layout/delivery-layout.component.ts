import { Component } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-delivery-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatIconModule
  ],
  templateUrl: './delivery-layout.component.html',
  styleUrl: './delivery-layout.component.css'
})
export class DeliveryLayoutComponent {

  constructor(
    private readonly authService: AuthService
  ) {}

  logout(): void {
    this.authService.logout();
  }
}