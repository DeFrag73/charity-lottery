import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminOrder } from '../../../../models/admin';
import { AdminApi } from '../../../../services/admin-api';
import { OrderCard } from './order-card';

describe('OrderCard', () => {
  const order: AdminOrder = {
    id: '1',
    name: 'Оля',
    phone: '+380000000001',
    email: 'a@example.com',
    quantity: 15,
    amount: 1500,
    status: 'pending',
    tickets: [],
  };
  const confirm = vi.fn();
  const emitted = vi.fn();
  let fixture: ComponentFixture<OrderCard>;
  let element: HTMLElement;

  const pay = async (amount: string) => {
    const input = element.querySelector('input')!;
    input.value = amount;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const submit = () =>
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));

  beforeEach(async () => {
    emitted.mockReset();
    confirm.mockReset().mockResolvedValue({ ...order, status: 'confirmed' });
    TestBed.configureTestingModule({
      imports: [OrderCard],
      providers: [{ provide: AdminApi, useValue: { confirm } }],
    });
    fixture = TestBed.createComponent(OrderCard);
    fixture.componentRef.setInput('order', order);
    fixture.componentInstance.confirmed.subscribe(emitted);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should count tickets from the received amount', async () => {
    await pay('1553');
    expect(element.querySelector('.error')!.textContent).toContain('15 квитків, 53 грн донату');
  });

  it('should confirm once with the received amount', async () => {
    await pay('1553');
    submit();
    submit();
    await fixture.whenStable();
    expect(confirm).toHaveBeenCalledExactlyOnceWith('1', 1553);
    expect(emitted).toHaveBeenCalledTimes(1);
  });

  it.each(['', '0', '-5'])('should not confirm amount "%s"', async (amount) => {
    await pay(amount);
    submit();
    await fixture.whenStable();
    expect(confirm).not.toHaveBeenCalled();
  });

  it('should show a message when the request fails', async () => {
    confirm.mockRejectedValue(new Error('offline'));
    submit();
    await fixture.whenStable();
    expect(element.querySelector('[role=alert]')!.textContent).toContain('Не вдалося');
    expect(emitted).not.toHaveBeenCalled();
  });

  it('should show ticket numbers of a confirmed order', async () => {
    fixture.componentRef.setInput('order', {
      ...order,
      status: 'confirmed',
      paidAmount: 250,
      tickets: ['001', '002'],
    });
    await fixture.whenStable();
    expect(element.querySelector('form')).toBeNull();
    expect(element.querySelector('.result')!.textContent).toContain('001–002');
  });
});
