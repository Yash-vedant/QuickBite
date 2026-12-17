import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AuthService } from '../../../core/services/auth.service';
import { SupportTicketService } from '../../../core/services/support-ticket.service';
import {
  CreateSupportTicketRequest,
  SupportTicket,
  TicketCategory,
  TicketStatus
} from '../../../core/models/support-ticket.model';

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSnackBarModule
  ],
  templateUrl: './support.component.html',
  styleUrl: './support.component.css'
})
export class SupportComponent {

  private readonly formBuilder = inject(FormBuilder);
  private readonly supportService = inject(SupportTicketService);
  private readonly authService = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);

  tickets: SupportTicket[] = [];

  loading = true;
  submitting = false;
  errorMessage = '';

  readonly isAdmin =
    this.authService.getRole() === 'ADMIN';

  readonly categories: {
    value: TicketCategory;
    label: string;
  }[] = [
    {
      value: 'ORDER_ISSUE',
      label: 'Order issue'
    },
    {
      value: 'PAYMENT_ISSUE',
      label: 'Payment issue'
    },
    {
      value: 'DELIVERY_ISSUE',
      label: 'Delivery issue'
    },
    {
      value: 'REFUND',
      label: 'Refund'
    },
    {
      value: 'RESTAURANT_ISSUE',
      label: 'Restaurant issue'
    },
    {
      value: 'ACCOUNT_ISSUE',
      label: 'Account issue'
    },
    {
      value: 'GENERAL',
      label: 'General'
    }
  ];

  readonly statuses: TicketStatus[] = [
    'OPEN',
    'IN_PROGRESS',
    'RESOLVED',
    'CLOSED'
  ];

  readonly ticketForm =
    this.formBuilder.nonNullable.group({
      subject: [
        '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],
      category: [
        'GENERAL' as TicketCategory,
        Validators.required
      ],
      description: [
        '',
        [
          Validators.required,
          Validators.maxLength(1000)
        ]
      ],
      orderId: [
        ''
      ]
    });

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    this.loading = true;
    this.errorMessage = '';

    const request$ = this.isAdmin
      ? this.supportService.getAllTickets()
      : this.supportService.getMyTickets();

    request$.subscribe({
      next: tickets => {
        this.tickets = [...tickets].sort(
          (first, second) =>
            this.getTime(second.createdAt) -
            this.getTime(first.createdAt)
        );

        this.loading = false;
      },
      error: error => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to load support tickets.';

        this.loading = false;
      }
    });
  }

  submitTicket(): void {
    if (this.ticketForm.invalid || this.submitting) {
      this.ticketForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';

    const value =
      this.ticketForm.getRawValue();

    const request: CreateSupportTicketRequest = {
      subject: value.subject.trim(),
      category: value.category,
      description: value.description.trim(),
      orderId: value.orderId.trim() || undefined
    };

    this.supportService.createTicket(request).subscribe({
      next: ticket => {
        this.tickets = [
          ticket,
          ...this.tickets
        ];

        this.ticketForm.reset({
          subject: '',
          category: 'GENERAL',
          description: '',
          orderId: ''
        });

        this.submitting = false;

        this.snackBar.open(
          'Support ticket created successfully.',
          'Close',
          {
            duration: 3500
          }
        );
      },
      error: error => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to create the support ticket.';

        this.submitting = false;
      }
    });
  }

  updateTicketStatus(
    ticket: SupportTicket,
    status: TicketStatus
  ): void {
    if (!this.isAdmin || ticket.status === status) {
      return;
    }

    this.supportService
      .updateStatus(ticket.ticketId, status)
      .subscribe({
        next: updatedTicket => {
          const index =
            this.tickets.findIndex(
              item =>
                item.ticketId ===
                updatedTicket.ticketId
            );

          if (index !== -1) {
            this.tickets[index] =
              updatedTicket;

            this.tickets = [
              ...this.tickets
            ];
          }

          this.snackBar.open(
            'Ticket status updated.',
            'Close',
            {
              duration: 2500
            }
          );
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to update ticket status.';
        }
      });
  }

  getCategoryLabel(
    category: TicketCategory
  ): string {
    const item =
      this.categories.find(
        value => value.value === category
      );

    return item?.label || category;
  }

  getStatusLabel(
    status: TicketStatus
  ): string {
    return status
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, character =>
        character.toUpperCase()
      );
  }

  getStatusClasses(
    status: TicketStatus
  ): string {
    switch (status) {
      case 'OPEN':
        return 'bg-amber-50 text-amber-700';

      case 'IN_PROGRESS':
        return 'bg-blue-50 text-blue-700';

      case 'RESOLVED':
        return 'bg-emerald-50 text-emerald-700';

      case 'CLOSED':
        return 'bg-gray-100 text-gray-600';

      default:
        return 'bg-gray-100 text-gray-600';
    }
  }

  getTime(
    value?: string
  ): number {
    if (!value) {
      return 0;
    }

    const time =
      new Date(value).getTime();

    return Number.isNaN(time)
      ? 0
      : time;
  }

  getRelativeTime(
    value?: string
  ): string {
    if (!value) {
      return '';
    }

    const created =
      this.getTime(value);

    if (!created) {
      return '';
    }

    const difference =
      Math.max(
        0,
        Date.now() - created
      );

    const minutes =
      Math.floor(
        difference / 60000
      );

    if (minutes < 1) {
      return 'Just now';
    }

    if (minutes < 60) {
      return `${minutes} min ago`;
    }

    const hours =
      Math.floor(minutes / 60);

    if (hours < 24) {
      return `${hours} hr ago`;
    }

    const days =
      Math.floor(hours / 24);

    if (days < 7) {
      return `${days} day${days === 1 ? '' : 's'} ago`;
    }

    return new Date(value).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }
    );
  }

  isFieldInvalid(
    fieldName:
      | 'subject'
      | 'category'
      | 'description'
  ): boolean {
    const field =
      this.ticketForm.controls[fieldName];

    return field.invalid &&
      (field.dirty || field.touched);
  }
}