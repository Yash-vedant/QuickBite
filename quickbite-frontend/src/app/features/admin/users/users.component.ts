import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AdminService } from '../../../core/services/admin.service';
import {
  AdminUser,
  AdminUserRole,
  AdminUserStatus
} from '../../../core/models/admin.model';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule
  ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css'
})
export class UsersComponent {

  private readonly adminService = inject(AdminService);
  private readonly snackBar = inject(MatSnackBar);

  users: AdminUser[] = [];

  loading = true;
  errorMessage = '';

  searchTerm = '';
  selectedRole: AdminUserRole | 'ALL' = 'ALL';
  selectedStatus: AdminUserStatus | 'ALL' = 'ALL';

  readonly roles: (AdminUserRole | 'ALL')[] = [
    'ALL',
    'CUSTOMER',
    'RESTAURANT_OWNER',
    'DELIVERY_PARTNER',
    'ADMIN'
  ];

  readonly statuses: (AdminUserStatus | 'ALL')[] = [
    'ALL',
    'ACTIVE',
    'INACTIVE',
    'BLOCKED',
    'PENDING'
  ];

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.adminService.getUsers().subscribe({
      next: users => {
        this.users = users;
        this.loading = false;
      },
      error: error => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to load users.';

        this.loading = false;
      }
    });
  }

  get filteredUsers(): AdminUser[] {
    const search =
      this.searchTerm.trim().toLowerCase();

    return this.users.filter(user => {
      const matchesSearch =
        !search ||
        `${user.firstName} ${user.lastName}`
          .toLowerCase()
          .includes(search) ||
        user.email
          .toLowerCase()
          .includes(search) ||
        (user.phone || '')
          .toLowerCase()
          .includes(search);

      const matchesRole =
        this.selectedRole === 'ALL' ||
        user.role === this.selectedRole;

      const matchesStatus =
        this.selectedStatus === 'ALL' ||
        user.status === this.selectedStatus;

      return (
        matchesSearch &&
        matchesRole &&
        matchesStatus
      );
    });
  }

  updateStatus(
    user: AdminUser,
    status: AdminUserStatus
  ): void {
    if (user.status === status) {
      return;
    }

    this.adminService
      .updateUserStatus(
        user.userId,
        status
      )
      .subscribe({
        next: updatedUser => {
          const index =
            this.users.findIndex(
              item =>
                item.userId ===
                updatedUser.userId
            );

          if (index !== -1) {
            this.users[index] =
              updatedUser;

            this.users = [
              ...this.users
            ];
          }

          this.snackBar.open(
            'User status updated.',
            'Close',
            { duration: 2500 }
          );
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to update user status.';
        }
      });
  }

  getRoleLabel(
    role: AdminUserRole
  ): string {
    return role
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, character =>
        character.toUpperCase()
      );
  }

  getStatusLabel(
    status: AdminUserStatus
  ): string {
    return status
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, character =>
        character.toUpperCase()
      );
  }

  getStatusClasses(
    status: AdminUserStatus
  ): string {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-50 text-emerald-700';

      case 'INACTIVE':
        return 'bg-gray-100 text-gray-600';

      case 'BLOCKED':
        return 'bg-red-50 text-red-700';

      case 'PENDING':
        return 'bg-amber-50 text-amber-700';

      default:
        return 'bg-gray-100 text-gray-600';
    }
  }

  getRoleClasses(
    role: AdminUserRole
  ): string {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-50 text-purple-700';

      case 'RESTAURANT_OWNER':
        return 'bg-blue-50 text-blue-700';

      case 'DELIVERY_PARTNER':
        return 'bg-orange-50 text-orange-700';

      default:
        return 'bg-quickbite-50 text-quickbite-700';
    }
  }
}