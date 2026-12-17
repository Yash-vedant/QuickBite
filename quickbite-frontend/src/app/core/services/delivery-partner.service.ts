import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  CreateDeliveryPartnerRequest,
  DeliveryPartner,
  DeliveryPartnerStatus
} from '../models/delivery-partner.model';

@Injectable({
  providedIn: 'root'
})
export class DeliveryPartnerService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    '/api/delivery';

  createProfile(
    request: CreateDeliveryPartnerRequest
  ): Observable<DeliveryPartner> {
    return this.http.post<DeliveryPartner>(
      `${this.apiUrl}/profile`,
      request
    );
  }

  getMyProfile(): Observable<DeliveryPartner> {
    return this.http.get<DeliveryPartner>(
      `${this.apiUrl}/profile`
    );
  }

  updateProfile(
    request: CreateDeliveryPartnerRequest
  ): Observable<DeliveryPartner> {
    return this.http.put<DeliveryPartner>(
      `${this.apiUrl}/profile`,
      request
    );
  }

  updateStatus(
    status: DeliveryPartnerStatus
  ): Observable<DeliveryPartner> {
    const params = new HttpParams()
      .set('status', status);

    return this.http.patch<DeliveryPartner>(
      `${this.apiUrl}/status`,
      null,
      { params }
    );
  }

  getAvailablePartners(): Observable<DeliveryPartner[]> {
    return this.http.get<DeliveryPartner[]>(
      `${this.apiUrl}/available`
    );
  }

  acceptOrder(
    orderId: string
  ): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/orders/${orderId}/accept`,
      null
    );
  }

  markOrderDelivered(
    orderId: string
  ): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/orders/${orderId}/delivered`,
      null
    );
  }
}