import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';

import {
  DeliveryPartner,
  DeliveryPartnerStatus
} from '../../../core/models/delivery-partner.model';

import { DeliveryPartnerService } from '../../../core/services/delivery-partner.service';

@Component({
  selector: 'app-delivery-partners',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './delivery-partners.component.html',
  styleUrl: './delivery-partners.component.css'
})
export class DeliveryPartnersComponent {

  private readonly deliveryService =
    inject(DeliveryPartnerService);

  partners: DeliveryPartner[] = [];

  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadPartners();
  }

  loadPartners(): void {

    this.loading = true;
    this.errorMessage = '';

    this.deliveryService
      .getAvailablePartners()
      .subscribe({
        next: partners => {
          this.partners = partners;
          this.loading = false;
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load available delivery partners.';

          this.loading = false;
        }
      });
  }

  getStatusClasses(
    status: DeliveryPartnerStatus
  ): string {

    switch (status) {

      case 'AVAILABLE':
        return 'bg-emerald-50 text-emerald-700';

      case 'BUSY':
        return 'bg-amber-50 text-amber-700';

      case 'OFFLINE':
        return 'bg-gray-100 text-gray-600';

      case 'BLOCKED':
        return 'bg-red-50 text-red-700';

      default:
        return 'bg-gray-100 text-gray-600';
    }
  }

  getVehicleLabel(
    vehicle: string
  ): string {

    return vehicle
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, character =>
        character.toUpperCase()
      );
  }
}