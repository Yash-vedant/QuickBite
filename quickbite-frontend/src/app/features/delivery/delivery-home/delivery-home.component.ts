import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import {
  CreateDeliveryPartnerRequest,
  DeliveryPartner,
  DeliveryPartnerStatus,
  VehicleType
} from '../../../core/models/delivery-partner.model';
import { DeliveryPartnerService } from '../../../core/services/delivery-partner.service';

@Component({
  selector: 'app-delivery-home',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSnackBarModule
  ],
  templateUrl: './delivery-home.component.html',
  styleUrl: './delivery-home.component.css'
})
export class DeliveryHomeComponent {

  private readonly formBuilder = inject(FormBuilder);
  private readonly deliveryService =
    inject(DeliveryPartnerService);
  private readonly snackBar =
    inject(MatSnackBar);

  profile: DeliveryPartner | null = null;

  loading = true;
  saving = false;
  editing = false;
  errorMessage = '';

  readonly vehicleTypes: VehicleType[] = [
    'BIKE',
    'SCOOTER',
    'CAR',
    'BICYCLE'
  ];

  readonly statuses: DeliveryPartnerStatus[] = [
    'AVAILABLE',
    'OFFLINE'
  ];

  readonly profileForm =
    this.formBuilder.nonNullable.group({
      fullName: [
        '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],
      phone: [
        '',
        [
          Validators.required,
          Validators.maxLength(20)
        ]
      ],
      vehicleType: [
        'BIKE' as VehicleType,
        Validators.required
      ],
      vehicleNumber: [
        '',
        Validators.maxLength(30)
      ]
    });

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading = true;
    this.errorMessage = '';

    this.deliveryService.getMyProfile().subscribe({
      next: profile => {
        this.profile = profile;

        this.profileForm.patchValue({
          fullName: profile.fullName,
          phone: profile.phone,
          vehicleType: profile.vehicleType,
          vehicleNumber: profile.vehicleNumber || ''
        });

        this.loading = false;
      },
      error: error => {
        if (error?.status === 404) {
          this.profile = null;
          this.loading = false;
          return;
        }

        this.errorMessage =
          error?.error?.message ||
          'Unable to load your delivery profile.';

        this.loading = false;
      }
    });
  }

  saveProfile(): void {
    if (
      this.profileForm.invalid ||
      this.saving
    ) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const value =
      this.profileForm.getRawValue();

    const request: CreateDeliveryPartnerRequest = {
      fullName: value.fullName.trim(),
      phone: value.phone.trim(),
      vehicleType: value.vehicleType,
      vehicleNumber:
        value.vehicleNumber.trim() || undefined
    };

    const request$ = this.profile
      ? this.deliveryService.updateProfile(request)
      : this.deliveryService.createProfile(request);

    request$.subscribe({
      next: profile => {
        this.profile = profile;
        this.editing = false;
        this.saving = false;

        this.profileForm.patchValue({
          fullName: profile.fullName,
          phone: profile.phone,
          vehicleType: profile.vehicleType,
          vehicleNumber:
            profile.vehicleNumber || ''
        });

        this.snackBar.open(
          this.profile
            ? 'Delivery profile updated.'
            : 'Delivery profile created.',
          'Close',
          {
            duration: 3000
          }
        );
      },
      error: error => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to save your delivery profile.';

        this.saving = false;
      }
    });
  }

  updateStatus(
    status: DeliveryPartnerStatus
  ): void {
    if (
      !this.profile ||
      this.profile.status === status
    ) {
      return;
    }

    this.deliveryService
      .updateStatus(status)
      .subscribe({
        next: profile => {
          this.profile = profile;

          this.snackBar.open(
            `Status changed to ${this.getStatusLabel(status)}.`,
            'Close',
            {
              duration: 2500
            }
          );
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to update your availability.';
        }
      });
  }

  startEditing(): void {
    if (!this.profile) {
      return;
    }

    this.profileForm.patchValue({
      fullName: this.profile.fullName,
      phone: this.profile.phone,
      vehicleType: this.profile.vehicleType,
      vehicleNumber:
        this.profile.vehicleNumber || ''
    });

    this.editing = true;
  }

  cancelEditing(): void {
    this.editing = false;

    if (!this.profile) {
      return;
    }

    this.profileForm.patchValue({
      fullName: this.profile.fullName,
      phone: this.profile.phone,
      vehicleType: this.profile.vehicleType,
      vehicleNumber:
        this.profile.vehicleNumber || ''
    });
  }

  getStatusLabel(
    status: DeliveryPartnerStatus
  ): string {
    return status
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, character =>
        character.toUpperCase()
      );
  }

  getVehicleLabel(
    vehicleType: VehicleType
  ): string {
    return vehicleType
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, character =>
        character.toUpperCase()
      );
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
}