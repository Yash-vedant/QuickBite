export type TicketCategory =
  | 'ORDER_ISSUE'
  | 'PAYMENT_ISSUE'
  | 'DELIVERY_ISSUE'
  | 'REFUND'
  | 'RESTAURANT_ISSUE'
  | 'ACCOUNT_ISSUE'
  | 'GENERAL';

export type TicketStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED';

export interface SupportTicket {
  ticketId: string;
  customerId: string;
  subject: string;
  category: TicketCategory;
  description: string;
  orderId?: string;
  status: TicketStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSupportTicketRequest {
  subject: string;
  category: TicketCategory;
  description: string;
  orderId?: string;
}

export interface UpdateTicketStatusRequest {
  status: TicketStatus;
}