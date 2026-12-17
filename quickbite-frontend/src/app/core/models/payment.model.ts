export type PaymentMethod =
  | 'CASH_ON_DELIVERY'
  | 'UPI'
  | 'CARD'
  | 'WALLET';

export type PaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SUCCESS'
  | 'FAILED'
  | 'REFUNDED';

export interface Payment {
  paymentId: string;
  orderId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  failureReason?: string;
  createdAt?: string;
}