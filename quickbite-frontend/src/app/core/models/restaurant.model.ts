export type RestaurantStatus =
  | 'PENDING'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'BLOCKED';

export interface Restaurant {
  restaurantId: string;
  name: string;
  description?: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  imageUrl?: string;
  status: RestaurantStatus;
  ownerId: string;
}