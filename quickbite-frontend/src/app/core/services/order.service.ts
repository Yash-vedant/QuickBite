import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Order, OrderStatus } from '../models/order.model';
import { CreateOrderRequest } from '../models/create-order-request.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/orders';

  createOrder(request: CreateOrderRequest): Observable<Order> {
    return this.http.post<Order>(
      this.apiUrl,
      request
    );
  }

  getOrder(orderId: string): Observable<Order> {
    return this.http.get<Order>(
      `${this.apiUrl}/${orderId}`
    );
  }

  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(
      `${this.apiUrl}/my`
    );
  }

  getRestaurantOrders(
    restaurantId: string
  ): Observable<Order[]> {
    return this.http.get<Order[]>(
      `${this.apiUrl}/restaurant/${restaurantId}`
    );
  }

  getDeliveryPartnerOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(
      `${this.apiUrl}/delivery/my`
    );
  }

  updateOrderStatus(
    orderId: string,
    status: OrderStatus
  ): Observable<Order> {

    const params = new HttpParams()
      .set('status', status);

    return this.http.patch<Order>(
      `${this.apiUrl}/${orderId}/status`,
      null,
      { params }
    );
  }

  assignDeliveryPartner(
    orderId: string,
    deliveryPartnerId: string
  ): Observable<Order> {

    return this.http.patch<Order>(
      `${this.apiUrl}/${orderId}/assign-delivery/${deliveryPartnerId}`,
      null
    );
  }

  cancelOrder(orderId: string): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${orderId}/cancel`,
      null
    );
  }
}