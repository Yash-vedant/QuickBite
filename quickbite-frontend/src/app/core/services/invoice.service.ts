import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Invoice } from '../models/invoice.model';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    '/api/invoices';

  generateInvoice(
    orderId: string
  ): Observable<Invoice> {
    return this.http.post<Invoice>(
      `${this.apiUrl}/order/${orderId}`,
      {}
    );
  }

  getInvoiceByOrderId(
    orderId: string
  ): Observable<Invoice> {
    return this.http.get<Invoice>(
      `${this.apiUrl}/order/${orderId}`
    );
  }

  getInvoiceById(
    invoiceId: string
  ): Observable<Invoice> {
    return this.http.get<Invoice>(
      `${this.apiUrl}/${invoiceId}`
    );
  }
}