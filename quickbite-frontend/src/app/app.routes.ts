import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: 'notifications', redirectTo: 'customer/notifications', pathMatch: 'full' },
  { path: 'orders', redirectTo: 'customer/orders', pathMatch: 'full' },
  { path: 'orders/:id', redirectTo: 'customer/orders/:id', pathMatch: 'full' },

  {
    path: '',
    loadComponent: () => import('./features/home/home/home.component').then(m => m.HomeComponent)
  },

  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },

  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },

  {
    path: 'restaurants',
    loadComponent: () => import('./features/restaurant/restaurant-list/restaurant-list.component').then(m => m.RestaurantListComponent)
  },

  {
    path: 'restaurants/:restaurantId',
    loadComponent: () => import('./features/restaurant/restaurant-details/restaurant-details.component').then(m => m.RestaurantDetailsComponent)
  },

  {
    path: 'restaurants/:restaurantId/reviews',
    loadComponent: () => import('./features/review/reviews/reviews.component').then(m => m.ReviewsComponent)
  },

  {
    path: 'restaurants/:restaurantId/menu',
    loadComponent: () => import('./features/menu/menu/menu.component').then(m => m.MenuComponent)
  },

  {
    path: 'menu',
    redirectTo: 'restaurants',
    pathMatch: 'full'
  },

  {
    path: 'coupons',
    loadComponent: () => import('./features/coupon/coupons/coupons.component').then(m => m.CouponsComponent)
  },

  {
    path: 'customer',
    loadComponent: () => import('./layout/customer-layout/customer-layout.component').then(m => m.CustomerLayoutComponent),
    canActivate: [
      authGuard,
      roleGuard
    ],
    data: {
      roles: ['CUSTOMER']
    },
    children: [

      {
        path: '',
        redirectTo: 'orders',
        pathMatch: 'full'
      },

      {
        path: 'orders',
        loadComponent: () => import('./features/order/orders/orders.component').then(m => m.OrdersComponent)
      },

      {
        path: 'orders/:id',
        loadComponent: () => import('./features/order/order-details/order-details.component').then(m => m.OrderDetailsComponent)
      },

      {
        path: 'cart',
        loadComponent: () => import('./features/cart/cart/cart.component').then(m => m.CartComponent)
      },

      { path: 'profile', loadComponent: () => import('./features/profile/profile/profile.component').then(m => m.ProfileComponent) },
      { path: 'addresses', loadComponent: () => import('./features/address/address-book/address-book.component').then(m => m.AddressBookComponent) },
      { path: 'invoice/:orderId', loadComponent: () => import('./features/invoice/invoice-details/invoice-details.component').then(m => m.InvoiceDetailsComponent) },
      {
        path: 'checkout',
        loadComponent: () => import('./features/checkout/checkout/checkout.component').then(m => m.CheckoutComponent)
      },

      {
        path: 'payment',
        loadComponent: () => import('./features/payment/payment/payment.component').then(m => m.PaymentComponent)
      },

      {
        path: 'favorites',
        loadComponent: () => import('./features/favorite/favorites/favorites.component').then(m => m.FavoritesComponent)
      },

      {
        path: 'notifications',
        loadComponent: () => import('./features/notification/notifications/notifications.component').then(m => m.NotificationsComponent)
      },

      {
        path: 'support',
        loadComponent: () => import('./features/support/support/support.component').then(m => m.SupportComponent)
      }

    ]
  },

  {
    path: 'cart',
    redirectTo: 'customer/cart',
    pathMatch: 'full'
  },

  {
    path: 'checkout',
    redirectTo: 'customer/checkout',
    pathMatch: 'full'
  },

  {
    path: 'payment',
    redirectTo: 'customer/payment',
    pathMatch: 'full'
  },

  {
    path: 'restaurant',
    loadComponent: () => import('./layout/restaurant-layout/restaurant-layout.component').then(m => m.RestaurantLayoutComponent),
    canActivate: [
      authGuard,
      roleGuard
    ],
    data: {
      roles: ['RESTAURANT_OWNER']
    },
    children: [
{ path: '', loadComponent: () => import('./features/restaurant/kitchens/kitchens.component').then(m => m.KitchensComponent) },
      { path: 'create', loadComponent: () => import('./features/restaurant/restaurant-create/restaurant-create.component').then(m => m.RestaurantCreateComponent) },
      { path: ':restaurantId/orders', loadComponent: () => import('./features/restaurant/restaurant-orders/restaurant-orders.component').then(m => m.RestaurantOrdersComponent) },
      { path: ':restaurantId/menu', loadComponent: () => import('./features/restaurant/menu-management/menu-management.component').then(m => m.MenuManagementComponent) },
      { path: ':restaurantId/settings', loadComponent: () => import('./features/restaurant/restaurant-settings/restaurant-settings.component').then(m => m.RestaurantSettingsComponent) },
      { path: ':restaurantId', loadComponent: () => import('./features/restaurant/restaurant-dashboard/restaurant-dashboard.component').then(m => m.RestaurantDashboardComponent) }
    ]
  },

  {
    path: 'delivery',
    loadComponent: () => import('./layout/delivery-layout/delivery-layout.component').then(m => m.DeliveryLayoutComponent),
    canActivate: [
      authGuard,
      roleGuard
    ],
    data: {
      roles: ['DELIVERY_PARTNER']
    },
    children: [

      {
        path: '',
        loadComponent: () => import('./features/delivery/delivery-dashboard/delivery-dashboard.component').then(m => m.DeliveryDashboardComponent)
      },

      {
        path: 'profile',
        loadComponent: () => import('./features/delivery/delivery-home/delivery-home.component').then(m => m.DeliveryHomeComponent)
      }

    ]
  },

  {
    path: 'admin',
    loadComponent: () => import('./layout/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [
      authGuard,
      roleGuard
    ],
    data: {
      roles: ['ADMIN']
    },
    children: [

      {
        path: '',
        loadComponent: () => import('./features/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
      },

      {
        path: 'home',
        loadComponent: () => import('./features/admin/admin-home/admin-home.component').then(m => m.AdminHomeComponent)
      },

      {
        path: 'users',
        loadComponent: () => import('./features/admin/users/users.component').then(m => m.UsersComponent)
      },

      {
        path: 'restaurants',
        loadComponent: () => import('./features/admin/restaurants/restaurants.component').then(m => m.RestaurantsComponent)
      },

      {
        path: 'orders',
        loadComponent: () => import('./features/admin/orders/orders.component').then(m => m.OrdersComponent)
      },

      {
        path: 'delivery-partners',
        loadComponent: () => import('./features/admin/delivery-partners/delivery-partners.component').then(m => m.DeliveryPartnersComponent)
      },

      {
        path: 'support', loadComponent: () => import('./features/admin/support/support.component').then(m => m.SupportComponent)
      },
      {
        path: 'coupons', loadComponent: () => import('./features/admin/coupons/coupons.component').then(m => m.CouponsComponent)
      },
      {
        path: 'analytics',
        loadComponent: () => import('./features/analytics/analytics/analytics.component').then(m => m.AnalyticsComponent)
      }

    ]
  },

  {
    path: '**',
    redirectTo: ''
  }

];