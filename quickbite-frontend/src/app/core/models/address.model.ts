export interface Address {
  addressId: string;
  label: string;
  addressLine: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  phone?: string;
  defaultAddress: boolean;
}

export interface CreateAddressRequest {
  label: string;
  addressLine: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  phone?: string;
  defaultAddress: boolean;
}