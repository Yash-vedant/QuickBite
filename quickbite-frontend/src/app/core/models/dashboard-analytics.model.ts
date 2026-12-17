export interface DashboardAnalytics {
  totalUsers: number;
  totalCustomers: number;
  totalRestaurantOwners: number;
  totalDeliveryPartners: number;

  totalRestaurants: number;
  activeRestaurants: number;

  totalOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;

  totalRevenue: number;

  ordersByStatus: Record<string, number>;
}