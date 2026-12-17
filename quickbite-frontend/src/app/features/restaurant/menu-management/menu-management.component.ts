import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import {
  MenuItem
} from '../../../core/models/menu-item.model';

import {
  CreateMenuItemRequest,
  MenuService
} from '../../../core/services/menu.service';

@Component({
  selector: 'app-menu-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './menu-management.component.html'
})
export class MenuManagementComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly menuService = inject(MenuService);

  restaurantId = '';

  menuItems: MenuItem[] = [];

  loading = true;
  saving = false;
  errorMessage = '';

  editingId: string | null = null;

  form: CreateMenuItemRequest = this.emptyForm();

  ngOnInit(): void {
    this.restaurantId =
      this.route.snapshot.paramMap.get('restaurantId') || '';

    if (!this.restaurantId) {
      this.errorMessage =
        'Restaurant ID is missing.';
      this.loading = false;
      return;
    }

    this.loadMenu();
  }

  loadMenu(): void {
    this.loading = true;

    this.menuService
      .getRestaurantMenu(this.restaurantId)
      .subscribe({
        next: items => {
          this.menuItems = items;
          this.loading = false;
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load menu.';
          this.loading = false;
        }
      });
  }

  startAdd(): void {
    this.editingId = null;
    this.form = this.emptyForm();
  }

  startEdit(item: MenuItem): void {
    this.editingId = item.menuItemId;

    this.form = {
      name: item.name,
      description: item.description || '',
      price: item.price,
      imageUrl: item.imageUrl || '',
      vegetarian: item.vegetarian
    };
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form = this.emptyForm();
  }

  saveItem(): void {
    if (
      !this.form.name.trim() ||
      !this.form.price ||
      this.form.price <= 0
    ) {
      this.errorMessage =
        'Food name and a valid price are required.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const request = {
      ...this.form,
      name: this.form.name.trim()
    };

    const request$ = this.editingId
      ? this.menuService.updateMenuItem(
          this.editingId,
          request
        )
      : this.menuService.createMenuItem(
          this.restaurantId,
          request
        );

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.cancelEdit();
        this.loadMenu();
      },
      error: error => {
        this.saving = false;
        this.errorMessage =
          error?.error?.message ||
          'Unable to save menu item.';
      }
    });
  }

  toggleAvailability(item: MenuItem): void {
    this.menuService
      .updateAvailability(
        item.menuItemId,
        !item.available
      )
      .subscribe({
        next: updated => {
          this.menuItems = this.menuItems.map(
            current =>
              current.menuItemId === updated.menuItemId
                ? updated
                : current
          );
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to update availability.';
        }
      });
  }

  deleteItem(item: MenuItem): void {
    if (
      !window.confirm(
        `Delete ${item.name} from the menu?`
      )
    ) {
      return;
    }

    this.menuService
      .deleteMenuItem(item.menuItemId)
      .subscribe({
        next: () => this.loadMenu(),
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to delete menu item.';
        }
      });
  }

  private emptyForm(): CreateMenuItemRequest {
    return {
      name: '',
      description: '',
      price: 0,
      imageUrl: '',
      vegetarian: false
    };
  }

  trackByItem(
    _index: number,
    item: MenuItem
  ): string {
    return item.menuItemId;
  }
}