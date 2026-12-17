export type MenuItemStatus =
  | 'AVAILABLE'
  | 'UNAVAILABLE'
  | 'OUT_OF_STOCK';

export interface MenuItem {
  menuItemId: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  vegetarian: boolean;
  available: boolean;
  status: MenuItemStatus;
  restaurantId: string;
}

export interface CreateMenuItemRequest {
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  vegetarian: boolean;
}