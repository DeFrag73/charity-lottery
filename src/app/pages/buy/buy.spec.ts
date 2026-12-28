import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { Orders } from '../../services/orders';
import { Buy } from './buy';

describe('Buy', () => {
  let fixture: ComponentFixture<Buy>;
  let element: HTMLElement;
  const create = vi.fn();

  const fill = (id: string, value: string) => {
    const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  const fillAll = () => {
    fill('name', ' Оля ');
    fill('phone', '067 123 45 67');
    fill('email', 'olya@example.com');
    fill('quantity', '3');
  };
  const submit = async () => {
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    create.mockReset().mockResolvedValue({ id: '42', amount: 300, paymentUrl: '' });

    await TestBed.configureTestingModule({
      imports: [Buy],
      providers: [provideRouter([]), { provide: Orders, useValue: { create } }],
    }).compileComponents();

    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(Buy);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should show errors and send nothing when the form is empty', async () => {
    await submit();

    expect(create).not.toHaveBeenCalled();
    expect(element.querySelector('#name-error')!.textContent).toContain('Впиши своє ім’я');
    expect(element.querySelector('#phone-error')!.textContent).toContain('067 123 45 67');
    expect(element.querySelector('#email-error')!.textContent).toContain('Впиши пошту');
  });

  it('should show the amount for the chosen quantity', async () => {
    fill('quantity', '3');
    await fixture.whenStable();

    expect(element.querySelector('.pay-stub')!.textContent).toContain('3 квитки');
    expect(element.querySelector('.pay-stub b')!.textContent).toBe('300 грн');
  });

  it.each(['', '0', '1.5', '1000'])('should reject quantity "%s"', async (quantity) => {
    fillAll();
    fill('quantity', quantity);
    await submit();

    expect(create).not.toHaveBeenCalled();
    expect(element.querySelector('#quantity-error')!.textContent).not.toBe('');
  });

  it('should send the order and open the payment page', async () => {
    fillAll();
    await submit();

    expect(create).toHaveBeenCalledExactlyOnceWith({
      name: 'Оля',
      phone: '+380671234567',
      email: 'olya@example.com',
      quantity: 3,
    });
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['/payment', '42']);
  });

  it('should send one order on a double submit', async () => {
    fillAll();
    submit();
    await submit();

    expect(create).toHaveBeenCalledTimes(1);
  });

  it('should show a message on failure and allow a retry', async () => {
    create.mockRejectedValueOnce(new Error('offline'));
    fillAll();
    await submit();
    expect(element.querySelector('[role=alert]')!.textContent).toContain('Не вдалося');

    await submit();
    expect(create).toHaveBeenCalledTimes(2);
    expect(element.querySelector('[role=alert]')!.textContent).not.toContain('Не вдалося');
  });

  it('should not open the payment page after the user has left', async () => {
    let finish!: (order: object) => void;
    create.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
    fillAll();
    submit();
    fixture.destroy();
    finish({ id: '42' });
    await new Promise((resolve) => setTimeout(resolve));

    expect(TestBed.inject(Router).navigate).not.toHaveBeenCalled();
  });
});
