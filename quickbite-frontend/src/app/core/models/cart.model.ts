export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  menuItemName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Cart {
  cartId: string;
  userId: string;
  totalAmount: number;
  items: CartItem[];
}