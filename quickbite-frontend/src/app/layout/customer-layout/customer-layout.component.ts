import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import {
  CustomerNavbarComponent
} from '../../shared/components/customer-navbar/customer-navbar.component';

import {
  FooterComponent
} from '../../shared/components/footer/footer.component';

@Component({
  selector: 'app-customer-layout',
  standalone: true,

  imports: [
    RouterOutlet,
    CustomerNavbarComponent,
    FooterComponent
  ],

  templateUrl:
    './customer-layout.component.html',

  styleUrl:
    './customer-layout.component.css'
})
export class CustomerLayoutComponent {
}