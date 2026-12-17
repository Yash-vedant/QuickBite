export type UserRole =
  | 'CUSTOMER'
  | 'RESTAURANT_OWNER'
  | 'DELIVERY_PARTNER'
  | 'ADMIN';

export type UserStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'BLOCKED'
  | 'PENDING';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profileImageUrl?: string;
  role: UserRole;
  status: UserStatus;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
}

export interface AuthResponse {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  token: string;
}

export interface UpdateUserRequest {
  firstName: string;
  lastName: string;
  phone: string;
  profileImageUrl?: string;
}