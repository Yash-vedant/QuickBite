import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Address,
  CreateAddressRequest
} from '../models/address.model';

@Injectable({
  providedIn: 'root'
})
export class AddressService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/addresses';

  createAddress(request: CreateAddressRequest): Observable<Address> {
    return this.http.post<Address>(
      this.apiUrl,
      request
    );
  }

  getMyAddresses(): Observable<Address[]> {
    return this.http.get<Address[]>(
      this.apiUrl
    );
  }

  getAddress(addressId: string): Observable<Address> {
    return this.http.get<Address>(
      `${this.apiUrl}/${addressId}`
    );
  }

  updateAddress(
    addressId: string,
    request: CreateAddressRequest
  ): Observable<Address> {
    return this.http.put<Address>(
      `${this.apiUrl}/${addressId}`,
      request
    );
  }

  setDefaultAddress(addressId: string): Observable<Address> {
    return this.http.patch<Address>(
      `${this.apiUrl}/${addressId}/default`,
      {}
    );
  }

  deleteAddress(addressId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${addressId}`
    );
  }
}