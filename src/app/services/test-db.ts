import { Injectable } from '@angular/core';

import { AdminOrder, Winner } from '../models/admin';

interface Data {
  orders: AdminOrder[];
  winners: Winner[];
}

const STORAGE_KEY = 'test-db';

const paid = (
  id: string,
  name: string,
  phone: string,
  from: number,
  count: number,
): AdminOrder => ({
  id,
  name,
  phone,
  email: `test${id}@example.com`,
  quantity: count,
  amount: count * 100,
  status: 'confirmed',
  paidAmount: count * 100,
  tickets: Array.from({ length: count }, (_, i) => String(from + i).padStart(3, '0')),
});

const pending = (id: string, name: string, phone: string, quantity: number): AdminOrder => ({
  id,
  name,
  phone,
  email: `test${id}@example.com`,
  quantity,
  amount: quantity * 100,
  status: 'pending',
  tickets: [],
});

const START: Data = {
  orders: [
    paid('100001', 'Тест Перший', '+380000000001', 1, 3),
    paid('100002', 'Тест Друга', '+380000000002', 4, 5),
    paid('100003', 'Тест Третій', '+380000000003', 9, 1),
    paid('100004', 'Тест Перший', '+380000000001', 10, 2),
    pending('100005', 'Тест Четверта', '+380000000004', 15),
    pending('100006', 'Тест П’ятий', '+380000000005', 1),
  ],
  winners: [],
};

/** Тимчасова заміна бека: живе у вкладці браузера. Видалити, коли підключимо бек. */
@Injectable({ providedIn: 'root' })
export class TestDb {
  async read(): Promise<Data> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : structuredClone(START);
  }

  write(data: Data): void {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
}
