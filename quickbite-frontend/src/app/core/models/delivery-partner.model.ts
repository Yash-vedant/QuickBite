export type DeliveryPartnerStatus =
  | 'AVAILABLE'
  | 'BUSY'
  | 'OFFLINE'
  | 'BLOCKED';

export type VehicleType =
  | 'BIKE'
  | 'SCOOTER'
  | 'CAR'
  | 'BICYCLE';

export interface DeliveryPartner {
  deliveryPartnerId: string;
  userId: string;
  fullName: string;
  phone: string;
  vehicleType: VehicleType;
  vehicleNumber?: string;
  status: DeliveryPartnerStatus;
}

export interface CreateDeliveryPartnerRequest {
  fullName: string;
  phone: string;
  vehicleType: VehicleType;
  vehicleNumber?: string;
}