import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  MatSnackBar,
  MatSnackBarModule
} from '@angular/material/snack-bar';

import {
  Order,
  OrderStatus
} from '../../../core/models/order.model';

import {
  OrderService
} from '../../../core/services/order.service';

import {
  DeliveryPartnerService
} from '../../../core/services/delivery-partner.service';

import {
  DeliveryPartner
} from '../../../core/models/delivery-partner.model';

import {
  AuthService
} from '../../../core/services/auth.service';

@Component({
  selector: 'app-delivery-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatSnackBarModule
  ],
  templateUrl: './delivery-dashboard.component.html',
  styleUrl: './delivery-dashboard.component.css'
})
export class DeliveryDashboardComponent {

  private readonly orderService =
    inject(OrderService);

  private readonly deliveryService =
    inject(DeliveryPartnerService);

  private readonly snackBar =
    inject(MatSnackBar);

  private readonly authService =
    inject(AuthService);

  private readonly router =
    inject(Router);

  profile: DeliveryPartner | null = null;
  orders: Order[] = [];

  loading = true;
  errorMessage = '';

  processingOrderId = '';

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.deliveryService.getMyProfile().subscribe({
      next: profile => {
        this.profile = profile;
        this.loadOrders();
      },
      error: error => {
        if (error?.status === 404) {
          this.profile = null;
          this.orders = [];
          this.loading = false;
          return;
        }

        this.errorMessage =
          error?.error?.message ||
          'Unable to load delivery profile.';

        this.loading = false;
      }
    });
  }

  loadOrders(): void {
    this.orderService
      .getDeliveryPartnerOrders()
      .subscribe({
        next: orders => {
          this.orders = [...orders].sort(
            (first, second) =>
              this.getTime(second.createdAt) -
              this.getTime(first.createdAt)
          );

          this.loading = false;
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load delivery orders.';

          this.loading = false;
        }
      });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  get activeOrders(): Order[] {
    return this.orders.filter(
      order =>
        order.status === 'READY_FOR_PICKUP' ||
        order.status === 'OUT_FOR_DELIVERY'
    );
  }

  get completedOrders(): Order[] {
    return this.orders.filter(
      order =>
        order.status === 'DELIVERED'
    );
  }

  acceptOrder(order: Order): void {
    if (this.processingOrderId) {
      return;
    }

    this.processingOrderId =
      order.orderId;

    this.deliveryService
      .acceptOrder(order.orderId)
      .subscribe({
        next: () => {
          this.processingOrderId = '';

          this.snackBar.open(
            'Order accepted successfully.',
            'Close',
            {
              duration: 2500
            }
          );

          this.loadOrders();

          this.deliveryService
            .getMyProfile()
            .subscribe({
              next: profile =>
                this.profile = profile
            });
        },
        error: error => {
          this.processingOrderId = '';

          this.errorMessage =
            error?.error?.message ||
            'Unable to accept this order.';
        }
      });
  }

  markDelivered(order: Order): void {
    if (this.processingOrderId) {
      return;
    }

    this.processingOrderId =
      order.orderId;

    this.deliveryService
      .markOrderDelivered(order.orderId)
      .subscribe({
        next: () => {
          this.processingOrderId = '';

          this.snackBar.open(
            'Order marked as delivered.',
            'Close',
            {
              duration: 2500
            }
          );

          this.loadOrders();

          this.deliveryService
            .getMyProfile()
            .subscribe({
              next: profile =>
                this.profile = profile
            });
        },
        error: error => {
          this.processingOrderId = '';

          this.errorMessage =
            error?.error?.message ||
            'Unable to mark this order as delivered.';
        }
      });
  }

  getStatusLabel(
    status: OrderStatus
  ): string {
    return status
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, character =>
        character.toUpperCase()
      );
  }

  getStatusClasses(
    status: OrderStatus
  ): string {
    switch (status) {
      case 'READY_FOR_PICKUP':
        return 'bg-amber-50 text-amber-700';

      case 'OUT_FOR_DELIVERY':
        return 'bg-blue-50 text-blue-700';

      case 'DELIVERED':
        return 'bg-emerald-50 text-emerald-700';

      case 'CANCELLED':
        return 'bg-red-50 text-red-700';

      default:
        return 'bg-gray-100 text-gray-600';
    }
  }

  getTime(
    value?: string
  ): number {
    if (!value) {
      return 0;
    }

    const time =
      new Date(value).getTime();

    return Number.isNaN(time)
      ? 0
      : time;
  }

  getRelativeTime(
    value?: string
  ): string {
    const created =
      this.getTime(value);

    if (!created) {
      return '';
    }

    const minutes =
      Math.floor(
        Math.max(
          0,
          Date.now() - created
        ) / 60000
      );

    if (minutes < 1) {
      return 'Just now';
    }

    if (minutes < 60) {
      return `${minutes} min ago`;
    }

    const hours =
      Math.floor(minutes / 60);

    if (hours < 24) {
      return `${hours} hr ago`;
    }

    const days =
      Math.floor(hours / 24);

    return `${days} day${days === 1 ? '' : 's'} ago`;
  }

  isProcessing(
    orderId: string
  ): boolean {
    return this.processingOrderId === orderId;
  }
}