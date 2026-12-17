import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Payment, PaymentMethod } from '../models/payment.model';

export interface CreatePaymentRequest {
  orderId: string;
  method: PaymentMethod;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/payments';

  createPayment(request: CreatePaymentRequest): Observable<Payment> {
    return this.http.post<Payment>(this.apiUrl, request);
  }

  getPaymentByOrderId(orderId: string): Observable<Payment> {
    return this.http.get<Payment>(
      `${this.apiUrl}/order/${orderId}`
    );
  }

  processPayment(paymentId: string): Observable<Payment> {
    return this.http.post<Payment>(
      `${this.apiUrl}/${paymentId}/process`,
      {}
    );
  }

  refundPayment(paymentId: string): Observable<Payment> {
    return this.http.post<Payment>(
      `${this.apiUrl}/${paymentId}/refund`,
      {}
    );
  }
}