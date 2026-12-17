import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  CreateSupportTicketRequest,
  SupportTicket,
  TicketStatus,
  UpdateTicketStatusRequest
} from '../models/support-ticket.model';

@Injectable({
  providedIn: 'root'
})
export class SupportTicketService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    '/api/support/tickets';

  createTicket(
    request: CreateSupportTicketRequest
  ): Observable<SupportTicket> {
    return this.http.post<SupportTicket>(
      this.apiUrl,
      request
    );
  }

  getMyTickets(): Observable<SupportTicket[]> {
    return this.http.get<SupportTicket[]>(
      `${this.apiUrl}/my`
    );
  }

  getTicket(
    ticketId: string
  ): Observable<SupportTicket> {
    return this.http.get<SupportTicket>(
      `${this.apiUrl}/${ticketId}`
    );
  }

  getAllTickets(): Observable<SupportTicket[]> {
    return this.http.get<SupportTicket[]>(
      this.apiUrl
    );
  }

  getTicketsByStatus(
    status: TicketStatus
  ): Observable<SupportTicket[]> {
    return this.http.get<SupportTicket[]>(
      `${this.apiUrl}/status/${status}`
    );
  }

  updateStatus(
    ticketId: string,
    status: TicketStatus
  ): Observable<SupportTicket> {
    const request: UpdateTicketStatusRequest = {
      status
    };

    return this.http.patch<SupportTicket>(
      `${this.apiUrl}/${ticketId}/status`,
      request
    );
  }
}