import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import {
  Order,
  OrderStatus
} from '../../../core/models/order.model';

import {
  DeliveryPartner
} from '../../../core/models/delivery-partner.model';

import { OrderService } from '../../../core/services/order.service';
import { DeliveryPartnerService } from '../../../core/services/delivery-partner.service';

@Component({
  selector: 'app-restaurant-orders',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './restaurant-orders.component.html'
})
export class RestaurantOrdersComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly deliveryService = inject(DeliveryPartnerService);

  restaurantId = '';

  orders: Order[] = [];
  deliveryPartners: DeliveryPartner[] = [];

  loading = true;
  errorMessage = '';

  options(status: OrderStatus): OrderStatus[] {
    if (status === 'PLACED') return [status, 'CONFIRMED'];
    if (status === 'CONFIRMED') return [status, 'PREPARING'];
    return [status];
  }

  ngOnInit(): void {
    this.restaurantId =
      this.route.snapshot.paramMap.get('restaurantId') || '';

    if (!this.restaurantId) {
      this.errorMessage =
        'Restaurant ID is missing.';
      this.loading = false;
      return;
    }

    this.loadOrders();
    this.loadDeliveryPartners();
  }

  loadOrders(): void {
    this.loading = true;

    this.orderService
      .getRestaurantOrders(this.restaurantId)
      .subscribe({
        next: orders => {
          this.orders = orders;
          this.loading = false;
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load restaurant orders.';
          this.loading = false;
        }
      });
  }

  loadDeliveryPartners(): void {
    this.deliveryService
      .getAvailablePartners()
      .subscribe({
        next: partners => {
          this.deliveryPartners = partners;
        }
      });
  }

  updateStatus(
    order: Order,
    status: OrderStatus
  ): void {
    this.orderService
      .updateOrderStatus(
        order.orderId,
        status
      )
      .subscribe({
        next: updated => {
          this.errorMessage = "";
          this.loadDeliveryPartners();
          this.orders = this.orders.map(
            current =>
              current.orderId === updated.orderId
                ? updated
                : current
          );
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to update order status.';
        }
      });
  }

  assignPartner(
    order: Order,
    partnerId: string
  ): void {
    if (!partnerId) {
      return;
    }

    this.orderService
      .assignDeliveryPartner(
        order.orderId,
        partnerId
      )
      .subscribe({
        next: updated => {
          this.errorMessage = "";
          this.loadDeliveryPartners();
          this.orders = this.orders.map(
            current =>
              current.orderId === updated.orderId
                ? updated
                : current
          );
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to assign delivery partner.';
        }
      });
  }

  getStatusLabel(status: OrderStatus): string {
    return status
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, char =>
        char.toUpperCase()
      );
  }

  trackByOrder(
    _index: number,
    order: Order
  ): string {
    return order.orderId;
  }
}