import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  Address,
  CreateAddressRequest
} from '../../../core/models/address.model';

import { AddressService } from '../../../core/services/address.service';

@Component({
  selector: 'app-address-book',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './address-book.component.html'
})
export class AddressBookComponent implements OnInit {

  private readonly addressService = inject(AddressService);

  addresses: Address[] = [];

  loading = true;
  saving = false;
  errorMessage = '';

  editingId: string | null = null;

  form: CreateAddressRequest = this.createEmptyForm();

  ngOnInit(): void {
    this.loadAddresses();
  }

  loadAddresses(): void {
    this.loading = true;
    this.errorMessage = '';

    this.addressService.getMyAddresses().subscribe({
      next: addresses => {
        this.addresses = addresses;
        this.loading = false;
      },
      error: error => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to load your addresses.';
        this.loading = false;
      }
    });
  }

  startAdd(): void {
    this.editingId = null;
    this.form = this.createEmptyForm();
    this.errorMessage = '';
  }

  startEdit(address: Address): void {
    this.editingId = address.addressId;

    this.form = {
      label: address.label,
      addressLine: address.addressLine,
      landmark: address.landmark || '',
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      phone: address.phone || '',
      defaultAddress: address.defaultAddress
    };

    this.errorMessage = '';
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form = this.createEmptyForm();
    this.errorMessage = '';
  }

  saveAddress(): void {
    if (
      !this.form.label.trim() ||
      !this.form.addressLine.trim() ||
      !this.form.city.trim() ||
      !this.form.state.trim() ||
      !this.form.pincode.trim()
    ) {
      this.errorMessage =
        'Please fill all required address fields.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const request: CreateAddressRequest = {
      ...this.form,
      label: this.form.label.trim(),
      addressLine: this.form.addressLine.trim(),
      city: this.form.city.trim(),
      state: this.form.state.trim(),
      pincode: this.form.pincode.trim(),
      landmark: this.form.landmark?.trim(),
      phone: this.form.phone?.trim()
    };

    const request$ = this.editingId
      ? this.addressService.updateAddress(
          this.editingId,
          request
        )
      : this.addressService.createAddress(request);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.cancelEdit();
        this.loadAddresses();
      },
      error: error => {
        this.saving = false;
        this.errorMessage =
          error?.error?.message ||
          'Unable to save the address.';
      }
    });
  }

  setDefault(address: Address): void {
    this.addressService
      .setDefaultAddress(address.addressId)
      .subscribe({
        next: () => this.loadAddresses(),
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to set default address.';
        }
      });
  }

  deleteAddress(address: Address): void {
    if (
      !window.confirm(
        `Delete the ${address.label} address?`
      )
    ) {
      return;
    }

    this.addressService
      .deleteAddress(address.addressId)
      .subscribe({
        next: () => this.loadAddresses(),
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to delete the address.';
        }
      });
  }

  private createEmptyForm(): CreateAddressRequest {
    return {
      label: '',
      addressLine: '',
      landmark: '',
      city: '',
      state: '',
      pincode: '',
      phone: '',
      defaultAddress: false
    };
  }

  trackByAddress(
    _index: number,
    address: Address
  ): string {
    return address.addressId;
  }
}