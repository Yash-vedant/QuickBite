import { Component, inject } from '@angular/core';
import { SupportTicketService } from '../../../core/services/support-ticket.service';
import { SupportTicket, TicketStatus } from '../../../core/models/support-ticket.model';

@Component({standalone:true, templateUrl:'./support.component.html'})
export class SupportComponent {
  private service = inject(SupportTicketService);
  tickets: SupportTicket[] = [];
  states: TicketStatus[] = ['OPEN','IN_PROGRESS','RESOLVED','CLOSED'];
  message = 'Loading…';
  constructor() {
    this.service.getAllTickets().subscribe({
      next: tickets => { this.tickets = tickets; this.message = tickets.length ? '' : 'No tickets yet.'; },
      error: () => this.message = 'Unable to load tickets.'
    });
  }
  update(ticket: SupportTicket, status: TicketStatus) {
    this.service.updateStatus(ticket.ticketId, status).subscribe({
      next: updated => { Object.assign(ticket, updated); this.message = 'Ticket updated.'; },
      error: () => this.message = 'Could not update the ticket.'
    });
  }
}
