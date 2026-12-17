import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-home.component.html',
  styleUrl: './admin-home.component.css'
})
export class AdminHomeComponent {

  readonly sections = [
    {
      title: 'Users',
      description: 'Manage customer, owner, delivery and admin accounts.',
      route: '/admin/users',
      icon: 'group'
    },
    {
      title: 'Restaurants',
      description: 'Review restaurant applications and platform status.',
      route: '/admin/restaurants',
      icon: 'storefront'
    },
    {
      title: 'Orders',
      description: 'View the platform order status overview.',
      route: '/admin/orders',
      icon: 'receipt_long'
    },
    {
      title: 'Delivery partners',
      description: 'Review currently available delivery partners.',
      route: '/admin/delivery-partners',
      icon: 'two_wheeler'
    },
    {
      title: 'Analytics',
      description: 'Inspect platform-level business metrics.',
      route: '/admin/analytics',
      icon: 'analytics'
    }
  ];
}