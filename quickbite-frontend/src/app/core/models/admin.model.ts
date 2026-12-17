export type AdminUserRole =
  | 'CUSTOMER'
  | 'RESTAURANT_OWNER'
  | 'DELIVERY_PARTNER'
  | 'ADMIN';

export type AdminUserStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'BLOCKED'
  | 'PENDING';

export type AdminRestaurantStatus =
  | 'PENDING'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'BLOCKED';

export interface AdminUser {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: AdminUserRole;
  status: AdminUserStatus;
}

export interface AdminRestaurant {
  restaurantId: string;
  name: string;
  city?: string;
  state?: string;
  phone?: string;
  status: AdminRestaurantStatus;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
}

export interface UpdateUserStatusRequest {
  status: AdminUserStatus;
}

export interface UpdateRestaurantStatusRequest {
  status: AdminRestaurantStatus;
}