import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  FormField,
  FormRoot,
  form,
  max,
  min,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';

import { MAX_TICKETS, TICKET_PRICE } from '../../data/ticket';
import { Orders } from '../../services/orders';
import { normalizePhone } from '../../utils/phone';
import { ticketWord } from '../../utils/tickets';

interface BuyModel {
  name: string;
  phone: string;
  email: string;
  quantity: number | null;
}

@Component({
  selector: 'app-buy',
  imports: [FormField, FormRoot, RouterLink],
  templateUrl: './buy.html',
  styleUrl: './buy.scss',
})
export class Buy {
  private readonly orders = inject(Orders);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly price = TICKET_PRICE;
  protected readonly maxTickets = MAX_TICKETS;
  protected readonly failed = signal(false);

  private readonly model = signal<BuyModel>({ name: '', phone: '', email: '', quantity: 1 });

  protected readonly buyForm = form(
    this.model,
    (path) => {
      validate(path.name, ({ value }) =>
        value().trim() ? undefined : { kind: 'name', message: 'Впиши своє ім’я' },
      );
      validate(path.phone, ({ value }) =>
        normalizePhone(value())
          ? undefined
          : { kind: 'phone', message: 'Впиши номер у форматі 067 123 45 67' },
      );
      required(path.email, { message: 'Впиши пошту, на неї прийдуть квитки' });
      pattern(path.email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, {
        message: 'Перевір пошту, у ній є помилка',
      });
      required(path.quantity, { message: 'Впиши кількість квитків' });
      min(path.quantity, 1, { message: 'Потрібен хоча б один квиток' });
      max(path.quantity, MAX_TICKETS, { message: `Не більше ${MAX_TICKETS} за один раз` });
      validate(path.quantity, ({ value }) =>
        Number.isInteger(value() ?? 0)
          ? undefined
          : { kind: 'integer', message: 'Кількість має бути цілим числом' },
      );
    },
    {
      submission: {
        action: () => this.createOrder(),
        onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );

  protected readonly count = computed(() =>
    this.buyForm.quantity().valid() ? (this.model().quantity ?? 0) : 0,
  );
  protected readonly amount = computed(() => (this.count() * TICKET_PRICE).toLocaleString('uk'));
  protected readonly countWord = computed(() => ticketWord(this.count()));

  protected changeQuantity(step: number): void {
    const current = Math.floor(this.model().quantity ?? 0);
    const quantity = Math.min(MAX_TICKETS, Math.max(1, current + step));
    this.model.update((model) => ({ ...model, quantity }));
  }

  private async createOrder(): Promise<void> {
    const { name, phone, email, quantity } = this.model();
    this.failed.set(false);

    try {
      const order = await this.orders.create({
        name: name.trim(),
        phone: normalizePhone(phone)!,
        email: email.trim(),
        quantity: quantity!,
      });

      if (!this.destroyRef.destroyed) {
        await this.router.navigate(['/payment', order.id]);
      }
    } catch {
      this.failed.set(true);
    }
  }
}
