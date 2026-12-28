import { TICKET_PRICE } from '../data/ticket';

const rules = new Intl.PluralRules('uk');

export function ticketWord(count: number): string {
  switch (rules.select(count)) {
    case 'one':
      return 'квиток';
    case 'few':
      return 'квитки';
    default:
      return 'квитків';
  }
}

/** 1553 грн → 15 квитків, решта йде як донат. */
export function countTickets(amount: number): number {
  return Math.floor(amount / TICKET_PRICE);
}

/** Стискає номери, що йдуть підряд: 001, 002, 003, 007 → 001–003, 007. */
export function formatTickets(tickets: string[]): string {
  const ranges: [string, string][] = [];

  for (const ticket of tickets) {
    const last = ranges.at(-1);
    if (last && Number(last[1]) + 1 === Number(ticket)) {
      last[1] = ticket;
    } else {
      ranges.push([ticket, ticket]);
    }
  }
  return ranges.map(([from, to]) => (from === to ? from : `${from}–${to}`)).join(', ');
}
