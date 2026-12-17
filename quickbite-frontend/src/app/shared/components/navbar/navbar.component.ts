import {
  Component,
  OnDestroy,
  OnInit,
  inject
} from '@angular/core';

import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  filter,
  Subscription
} from 'rxjs';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';

import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { CartService } from '../../../core/services/cart.service';

import {
  User,
  UserRole
} from '../../../core/models/user.model';

@Component({
  selector: 'app-navbar',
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
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent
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

  constructor() {
    this.subscriptions.add(
      this.notificationService.unreadCount$
        .subscribe(count => {
          this.notificationCount =
            Number(count) || 0;
        })
    );

    this.subscriptions.add(
      this.cartService.cartItemCount$
        .subscribe(count => {
          this.cartItemCount =
            Number(count) || 0;
        })
    );

    this.subscriptions.add(
      this.router.events
        .pipe(
          filter(
            event =>
              event instanceof NavigationEnd
          )
        )
        .subscribe(() => {

          this.closeMobileMenu();

          if (
            this.isLoggedIn &&
            this.role === 'CUSTOMER'
          ) {
            this.refreshCustomerCounts();
          }
        })
    );
  }

  ngOnInit(): void {
    if (
      this.isLoggedIn &&
      this.role === 'CUSTOMER'
    ) {
      this.refreshCustomerCounts();
    }
  }

  get user(): User | null {
    return this.authService.getUser();
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get role(): UserRole | null {
    return this.authService.getRole();
  }

  get displayName(): string {
    const currentUser = this.user;

    if (!currentUser) {
      return 'Guest';
    }

    const name =
      `${currentUser.firstName ?? ''} ${currentUser.lastName ?? ''}`
        .trim();

    return name || currentUser.email;
  }

  get initials(): string {
    const currentUser = this.user;

    if (!currentUser) {
      return 'G';
    }

    const first =
      currentUser.firstName?.charAt(0) ?? '';

    const last =
      currentUser.lastName?.charAt(0) ?? '';

    return (
      `${first}${last}`.toUpperCase() ||
      'QB'
    );
  }

  private refreshCustomerCounts(): void {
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

  goToDashboard(): void {
    switch (this.role) {

      case 'CUSTOMER':
        this.router.navigate(['/customer']);
        break;

      case 'RESTAURANT_OWNER':
        this.router.navigate(['/restaurant']);
        break;

      case 'DELIVERY_PARTNER':
        this.router.navigate(['/delivery']);
        break;

      case 'ADMIN':
        this.router.navigate(['/admin']);
        break;

      default:
        this.router.navigate(['/']);
    }
  }

  get dashboardLabel(): string {
    switch (this.role) {

      case 'CUSTOMER':
        return 'My Account';

      case 'RESTAURANT_OWNER':
        return 'Restaurant Dashboard';

      case 'DELIVERY_PARTNER':
        return 'Delivery Dashboard';

      case 'ADMIN':
        return 'Admin Dashboard';

      default:
        return 'Dashboard';
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}