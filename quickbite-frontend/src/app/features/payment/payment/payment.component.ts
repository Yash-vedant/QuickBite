import { CommonModule } from '@angular/common';
import {
  Component,
  inject
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { FormsModule } from '@angular/forms';

import {
  PaymentMethod,
  Payment
} from '../../../core/models/payment.model';

import { PaymentService } from '../../../core/services/payment.service';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models/order.model';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],
  templateUrl: './payment.component.html',
  styleUrl: './payment.component.css'
})
export class PaymentComponent {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly paymentService =
    inject(PaymentService);

  private readonly orderService =
    inject(OrderService);

  order: Order | null = null;

  payment: Payment | null = null;

  selectedMethod: PaymentMethod =
    'CASH_ON_DELIVERY';

  loading = true;

  processing = false;

  errorMessage = '';

  readonly paymentMethods: {
    value: PaymentMethod;
    label: string;
    description: string;
  }[] = [
    {
      value: 'CASH_ON_DELIVERY',
      label: 'Cash on Delivery',
      description: 'Pay when your order arrives.'
    },
    {
      value: 'UPI',
      label: 'UPI',
      description: 'Pay using a UPI application.'
    },
    {
      value: 'CARD',
      label: 'Card',
      description: 'Use a debit or credit card.'
    },
    {
      value: 'WALLET',
      label: 'Wallet',
      description: 'Pay using a digital wallet.'
    }
  ];

  ngOnInit(): void {

    const orderId =
      this.route.snapshot.queryParamMap
        .get('orderId');

    if (!orderId) {
      this.errorMessage =
        'Order ID is missing.';
      this.loading = false;
      return;
    }

    this.loadOrder(orderId);
  }

  private loadOrder(
    orderId: string
  ): void {

    this.loading = true;
    this.errorMessage = '';

    this.orderService
      .getOrder(orderId)
      .subscribe({
        next: order => {

          this.order = order;
          this.loadExistingPayment(order.orderId);
        },

        error: error => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to load the order.';

          this.loading = false;
        }
      });
  }

  private loadExistingPayment(
    orderId: string
  ): void {

    this.paymentService
      .getPaymentByOrderId(orderId)
      .subscribe({
        next: payment => {
          this.payment = payment;
          this.selectedMethod = payment.method;
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }

  selectMethod(
    method: PaymentMethod
  ): void {

    if (!this.processing && !this.payment) {
      this.selectedMethod = method;
    }
  }

  payNow(): void {

    if (
      !this.order ||
      this.processing
    ) {
      return;
    }

    this.processing = true;
    this.errorMessage = '';

    if (this.payment) {
      this.processPayment(this.payment.paymentId);
      return;
    }
    this.paymentService
      .createPayment({
        orderId: this.order.orderId,
        method: this.selectedMethod
      })
      .subscribe({
        next: payment => {

          this.payment = payment;

          if (
            payment.status === 'PENDING' && payment.method !== 'CASH_ON_DELIVERY'
          ) {
            this.processPayment(
              payment.paymentId
            );

            return;
          }

          this.processing = false;
          this.refreshOrder();
        },

        error: error => {

          this.processing = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to create the payment.';
        }
      });
  }

  private processPayment(
    paymentId: string
  ): void {

    this.paymentService
      .processPayment(paymentId)
      .subscribe({
        next: payment => {

          this.payment = payment;
          this.processing = false;

          this.refreshOrder();
        },

        error: error => {

          this.processing = false;

          this.errorMessage =
            error?.error?.message ||
            'Payment processing failed.';
        }
      });
  }

  private refreshOrder(): void {

    if (!this.order) {
      return;
    }

    this.orderService
      .getOrder(this.order.orderId)
      .subscribe({
        next: order => {
          this.order = order;
        }
      });
  }

  goToOrder(): void {

    if (!this.order) {
      return;
    }

    this.router.navigate(
      [
        '/customer/orders',
        this.order.orderId
      ]
    );
  }

  getPaymentButtonLabel(): string {

    if (this.processing) {
      return 'Processing...';
    }

    if (
      this.selectedMethod ===
      'CASH_ON_DELIVERY'
    ) {
      return 'Confirm Cash on Delivery';
    }

    return 'Simulate payment';
  }

  get isSuccessful(): boolean {
    return this.payment?.status === 'SUCCESS' || this.cashDue;
  }

  get cashDue(): boolean {
    return this.payment?.method === 'CASH_ON_DELIVERY' && this.payment.status === 'PENDING';
  }

  get isFailed(): boolean {
    return this.payment?.status === 'FAILED';
  }
}