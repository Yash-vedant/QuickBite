export type NotificationType =
  | 'ORDER_PLACED'
  | 'ORDER_CONFIRMED'
  | 'ORDER_PREPARING'
  | 'ORDER_READY'
  | 'ORDER_OUT_FOR_DELIVERY'
  | 'ORDER_DELIVERED'
  | 'ORDER_CANCELLED'
  | 'PAYMENT_SUCCESS'
  | 'PAYMENT_FAILED'
  | 'COUPON'
  | 'SYSTEM';

export interface Notification {
  notificationId: string;
  type: NotificationType;
  title: string;
  message: string;
  referenceId?: string;
  read: boolean;
  createdAt?: string;
}