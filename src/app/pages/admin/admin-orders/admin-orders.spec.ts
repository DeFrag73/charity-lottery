import { TestBed } from '@angular/core/testing';

import { AdminApi } from '../../../services/admin-api';
import { AdminOrders } from './admin-orders';

describe('AdminOrders', () => {
  const order = {
    id: '1',
    name: 'Оля',
    phone: '+380000000001',
    email: 'a@example.com',
    quantity: 15,
    amount: 1500,
    status: 'pending',
    tickets: [],
  };

  it('should move a confirmed order to the other list', async () => {
    const confirm = vi.fn().mockResolvedValue({ ...order, status: 'confirmed', tickets: ['001'] });
    TestBed.configureTestingModule({
      imports: [AdminOrders],
      providers: [{ provide: AdminApi, useValue: { orders: async () => [order], confirm } }],
    });
    const fixture = TestBed.createComponent(AdminOrders);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('app-order-card').length).toBe(1);

    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(element.querySelectorAll('app-order-card').length).toBe(0);
    expect(element.querySelector('.filters')!.textContent).toContain('Підтверджені (1)');
  });

  it('should show a message when orders fail to load', async () => {
    const orders = vi.fn().mockRejectedValue(new Error('offline'));
    TestBed.configureTestingModule({
      imports: [AdminOrders],
      providers: [{ provide: AdminApi, useValue: { orders } }],
    });
    const fixture = TestBed.createComponent(AdminOrders);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Не вдалося');
  });
});
