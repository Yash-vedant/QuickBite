import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { OrderService } from '../../../core/services/order.service';
import {
  Order,
  OrderStatus
} from '../../../core/models/order.model';

import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    StatusBadgeComponent
  ],
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.css'
})
export class OrderDetailsComponent {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly orderService =
    inject(OrderService);

  order: Order | null = null;

  loading = true;
  errorMessage = '';

  readonly orderStatuses: OrderStatus[] = [
    'PLACED',
    'CONFIRMED',
    'PREPARING',
    'READY_FOR_PICKUP',
    'OUT_FOR_DELIVERY',
    'DELIVERED'
  ];

  ngOnInit(): void {

    const orderId =
      this.route.snapshot.paramMap.get('id');

    if (!orderId) {
      this.errorMessage =
        'Order ID is missing.';
      this.loading = false;
      return;
    }

    this.loadOrder(orderId);
  }

  private loadOrder(orderId: string): void {

    this.loading = true;
    this.errorMessage = '';

    this.orderService
      .getOrder(orderId)
      .subscribe({
        next: order => {
          this.order = order;
          this.loading = false;
        },

        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load order details.';

          this.loading = false;
        }
      });
  }

  getStatusIndex(): number {

    if (!this.order) {
      return -1;
    }

    return this.orderStatuses
      .indexOf(this.order.status);
  }

  isCompleted(
    status: OrderStatus
  ): boolean {

    if (!this.order) {
      return false;
    }

    return (
      this.getStatusIndex() >=
      this.orderStatuses.indexOf(status)
    );
  }

  canPay(): boolean {

    return !!this.order &&
      this.order.paymentStatus === 'PENDING' &&
      this.order.status !== 'CANCELLED';
  }

  goToPayment(): void {

    if (!this.order) {
      return;
    }

    this.router.navigate(
      ['/customer/payment'],
      {
        queryParams: {
          orderId: this.order.orderId
        }
      }
    );
  }

  cancelOrder(): void {

    if (
      !this.order ||
      (
        this.order.status !== 'PLACED' &&
        this.order.status !== 'CONFIRMED'
      )
    ) {
      return;
    }

    this.orderService
      .cancelOrder(this.order.orderId)
      .subscribe({
        next: () => {

          if (!this.order) {
            return;
          }

          this.order = {
            ...this.order,
            status: 'CANCELLED'
          };
        },

        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to cancel this order.';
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
}