export interface InvoiceItem {
  itemName: string;
  itemPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Invoice {
  invoiceId: string;
  invoiceNumber: string;
  orderId: string;

  customerName: string;
  customerEmail: string;

  restaurantName: string;

  deliveryAddress: string;
  deliveryPhone: string;

  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  totalAmount: number;

  issuedAt: string;

  items: InvoiceItem[];
}