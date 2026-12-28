import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Orders } from '../../services/orders';
import { Payment } from './payment';

describe('Payment', () => {
  let fixture: ComponentFixture<Payment>;
  let element: HTMLElement;
  const get = vi.fn();
  const order = { id: '123456', amount: 1500, paymentUrl: 'https://send.monobank.ua/jar/x' };

  const open = async () => {
    fixture = TestBed.createComponent(Payment);
    fixture.componentRef.setInput('id', '123456');
    element = fixture.nativeElement;
    await fixture.whenStable();
  };

  beforeEach(async () => {
    get.mockReset().mockResolvedValue(order);

    await TestBed.configureTestingModule({
      imports: [Payment],
      providers: [provideRouter([]), { provide: Orders, useValue: { get } }],
    }).compileComponents();
  });

  it('should show the order number, amount, bank link and status', async () => {
    await open();

    expect(get).toHaveBeenCalledWith('123456');
    expect(element.querySelector('.number b')!.textContent).toBe('123456');
    expect(element.querySelector('.pay-stub b')!.textContent).toMatch(/^1\s500 грн$/);
    expect(element.querySelector('.pay-stub a')!.getAttribute('href')).toBe(order.paymentUrl);
    expect(element.querySelector('.status')!.textContent).toContain('очікує перевірки');
  });

  it('should say when the order does not exist', async () => {
    get.mockResolvedValue(null);
    await open();

    expect(element.querySelector('h1')!.textContent).toBe('Замовлення не знайдено');
    expect(element.querySelector('.pay-stub')).toBeNull();
  });

  it('should show an error and load the order on retry', async () => {
    get.mockRejectedValueOnce(new Error('offline'));
    await open();
    expect(element.querySelector('[role=alert]')!.textContent).toContain('Не вдалося');

    element.querySelector<HTMLButtonElement>('button')!.click();
    await fixture.whenStable();
    expect(element.querySelector('.number b')!.textContent).toBe('123456');
  });
});
