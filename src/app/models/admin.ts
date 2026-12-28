export interface AdminOrder {
  id: string;
  name: string;
  phone: string;
  email: string;
  quantity: number;
  amount: number;
  status: 'pending' | 'confirmed';
  /** Сума, яка реально прийшла. Є тільки в підтверджених заявок. */
  paidAmount?: number;
  tickets: string[];
}

export interface Winner {
  place: number;
  ticket: string;
  name: string;
}

export interface TopBuyer {
  name: string;
  phoneEnd: string;
  count: number;
}

export interface DrawState {
  ticketCount: number;
  winners: Winner[];
  /** Список, бо найбільше квитків може бути в кількох людей порівну. */
  topBuyers: TopBuyer[];
}
