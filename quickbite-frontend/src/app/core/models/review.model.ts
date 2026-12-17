export interface Review {
  reviewId: string;
  customerId: string;
  customerName: string;
  restaurantId: string;
  rating: number;
  comment?: string;
  createdAt?: string;
}