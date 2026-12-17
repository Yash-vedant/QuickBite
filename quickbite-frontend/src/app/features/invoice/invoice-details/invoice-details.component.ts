import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import {
  Invoice
} from '../../../core/models/invoice.model';

import {
  InvoiceService
} from '../../../core/services/invoice.service';

@Component({
  selector: 'app-invoice-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './invoice-details.component.html'
})
export class InvoiceDetailsComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly invoiceService = inject(InvoiceService);

  invoice: Invoice | null = null;

  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    const orderId =
      this.route.snapshot.paramMap.get('orderId');

    if (!orderId) {
      this.errorMessage = 'Order ID is missing.';
      this.loading = false;
      return;
    }

    this.generateInvoice(orderId);
  }

  loadInvoice(orderId: string): void {
    this.loading = true;
    this.errorMessage = '';

    this.invoiceService
      .getInvoiceByOrderId(orderId)
      .subscribe({
        next: invoice => {
          this.invoice = invoice;
          this.loading = false;
        },
        error: error => {
          if (error?.status === 404) {
            this.generateInvoice(orderId);
            return;
          }

          this.errorMessage =
            error?.error?.message ||
            'Unable to load invoice.';
          this.loading = false;
        }
      });
  }

  private generateInvoice(orderId: string): void {
    this.invoiceService
      .generateInvoice(orderId)
      .subscribe({
        next: invoice => {
          this.invoice = invoice;
          this.loading = false;
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to generate invoice.';
          this.loading = false;
        }
      });
  }

  printInvoice(): void {
    window.print();
  }
}