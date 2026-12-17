export type OrderStatus =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED';

export interface OrderItem {
  orderItemId: string;
  itemName: string;
  itemPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  orderId: string;
  customerId: string;
  restaurantId: string;
  deliveryPartnerId?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  totalAmount: number;
  deliveryAddress: string;
  deliveryPhone?: string;
  customerNote?: string;
  createdAt?: string;
  items: OrderItem[];
}