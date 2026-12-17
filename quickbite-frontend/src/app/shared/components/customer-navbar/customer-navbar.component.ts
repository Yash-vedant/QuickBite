import {
  Component,
  OnDestroy,
  OnInit,
  inject
} from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  Subscription
} from 'rxjs';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';

import {
  AuthService
} from '../../../core/services/auth.service';

import {
  NotificationService
} from '../../../core/services/notification.service';

import {
  CartService
} from '../../../core/services/cart.service';

import {
  User
} from '../../../core/models/user.model';

@Component({
  selector: 'app-customer-navbar',
  standalone: true,

  imports: [
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatBadgeModule,
    MatDividerModule
  ],

  templateUrl:
    './customer-navbar.component.html',

  styleUrl:
    './customer-navbar.component.css'
})
export class CustomerNavbarComponent
  implements OnInit, OnDestroy {

  private readonly authService =
    inject(AuthService);

  private readonly router =
    inject(Router);

  private readonly notificationService =
    inject(NotificationService);

  private readonly cartService =
    inject(CartService);

  private readonly subscriptions =
    new Subscription();

  mobileMenuOpen = false;

  notificationCount = 0;
  cartItemCount = 0;


  ngOnInit(): void {

    this.subscriptions.add(
      this.notificationService
        .unreadCount$
        .subscribe(count => {

          this.notificationCount =
            Number(count) || 0;

        })
    );


    this.subscriptions.add(
      this.cartService
        .cartItemCount$
        .subscribe(count => {

          this.cartItemCount =
            Number(count) || 0;

        })
    );


    this.refreshCounts();
  }


  get user(): User | null {

    return this.authService.getUser();
  }


  get displayName(): string {

    const currentUser =
      this.user;

    if (!currentUser) {
      return 'Customer';
    }

    const name =
      `${currentUser.firstName ?? ''} ${currentUser.lastName ?? ''}`
        .trim();

    return (
      name ||
      currentUser.email ||
      'Customer'
    );
  }


  get initials(): string {

    const currentUser =
      this.user;

    if (!currentUser) {
      return 'C';
    }

    const first =
      currentUser.firstName
        ?.charAt(0) ?? '';

    const last =
      currentUser.lastName
        ?.charAt(0) ?? '';

    return (
      `${first}${last}`.toUpperCase() ||
      'QB'
    );
  }


  refreshCounts(): void {

    this.notificationService
      .refreshUnreadCount();

    this.cartService
      .refreshCartCount();
  }


  toggleMobileMenu(): void {

    this.mobileMenuOpen =
      !this.mobileMenuOpen;
  }


  closeMobileMenu(): void {

    this.mobileMenuOpen = false;
  }


  logout(): void {

    this.authService.logout();

    this.notificationCount = 0;
    this.cartItemCount = 0;

    this.closeMobileMenu();

    this.router.navigate(['/']);
  }


  ngOnDestroy(): void {

    this.subscriptions.unsubscribe();
  }
}