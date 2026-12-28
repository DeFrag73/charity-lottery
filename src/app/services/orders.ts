import { Injectable, inject } from '@angular/core';

import { TICKET_PRICE } from '../data/ticket';
import { Order, OrderRequest } from '../models/order';
import { TestDb } from './test-db';

const PAYMENT_URL = 'https://send.monobank.ua/jar/test';

/** Тестові дані. Коли буде бек, тут з'являться справжні запити. */
@Injectable({ providedIn: 'root' })
export class Orders {
  private readonly db = inject(TestDb);

  async create(request: OrderRequest): Promise<Order> {
    const data = await this.db.read();
    const id = String(Date.now()).slice(-6);
    const amount = request.quantity * TICKET_PRICE;

    data.orders.push({ ...request, id, amount, status: 'pending', tickets: [] });
    this.db.write(data);
    return { id, amount, paymentUrl: PAYMENT_URL };
  }

  /** Повертає null, якщо такого замовлення нема. */
  async get(id: string): Promise<Order | null> {
    const { orders } = await this.db.read();
    const order = orders.find((item) => item.id === id);
    return order ? { id, amount: order.amount, paymentUrl: PAYMENT_URL } : null;
  }
}
