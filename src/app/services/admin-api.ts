import { Injectable, inject, signal } from '@angular/core';

import { AdminOrder, DrawState, TopBuyer, Winner } from '../models/admin';
import { countTickets } from '../utils/tickets';
import { TestDb } from './test-db';

const LOGIN_KEY = 'test-admin';
const TEST_PASSWORD = 'test';

/**
 * Тестові дані. Вхід, підтвердження і вибір переможця має робити бек:
 * перевірка в браузері нічого не захищає.
 */
@Injectable({ providedIn: 'root' })
export class AdminApi {
  private readonly db = inject(TestDb);
  private readonly logged = signal(sessionStorage.getItem(LOGIN_KEY) === 'yes');

  readonly loggedIn = this.logged.asReadonly();

  /** Повертає false, якщо пароль неправильний. */
  async login(password: string): Promise<boolean> {
    await this.db.read();
    if (password !== TEST_PASSWORD) {
      return false;
    }
    sessionStorage.setItem(LOGIN_KEY, 'yes');
    this.logged.set(true);
    return true;
  }

  logout(): void {
    sessionStorage.removeItem(LOGIN_KEY);
    this.logged.set(false);
  }

  async orders(): Promise<AdminOrder[]> {
    return (await this.db.read()).orders;
  }

  async confirm(id: string, paidAmount: number): Promise<AdminOrder> {
    const data = await this.db.read();
    const order = data.orders.find((item) => item.id === id)!;

    if (order.status === 'pending') {
      const next = data.orders.flatMap((item) => item.tickets).length + 1;
      order.status = 'confirmed';
      order.paidAmount = paidAmount;
      order.tickets = Array.from({ length: countTickets(paidAmount) }, (_, i) =>
        String(next + i).padStart(3, '0'),
      );
      this.db.write(data);
    }
    return order;
  }

  async drawState(): Promise<DrawState> {
    const { orders, winners } = await this.db.read();
    const buyers = new Map<string, TopBuyer>();

    for (const { name, phone, tickets } of orders) {
      const count = (buyers.get(phone)?.count ?? 0) + tickets.length;
      buyers.set(phone, { name, phoneEnd: phone.slice(-4), count });
    }

    const list = [...buyers.values()];
    const most = Math.max(...list.map((buyer) => buyer.count));
    return {
      ticketCount: orders.flatMap((order) => order.tickets).length,
      winners,
      topBuyers: most > 0 ? list.filter((buyer) => buyer.count === most) : [],
    };
  }

  /** Повторний запит на те саме місце повертає того самого переможця. */
  async draw(place: number): Promise<Winner> {
    const data = await this.db.read();
    const existing = data.winners.find((winner) => winner.place === place);
    if (existing) {
      return existing;
    }

    const used = new Set(data.winners.map((winner) => winner.ticket));
    const pool = data.orders.flatMap(({ name, tickets }) =>
      tickets.filter((ticket) => !used.has(ticket)).map((ticket) => ({ place, ticket, name })),
    );
    if (!pool.length) {
      throw new Error('No tickets left');
    }

    const winner = pool[Math.floor(Math.random() * pool.length)];
    data.winners.push(winner);
    this.db.write(data);
    return winner;
  }
}
