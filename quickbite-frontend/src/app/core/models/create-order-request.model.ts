export interface CreateOrderRequest {
  deliveryAddress: string;
  deliveryPhone?: string;
  customerNote?: string;
  couponCode?: string;
}