import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { FormField, FormRoot, form, min, required } from '@angular/forms/signals';

import { TICKET_PRICE } from '../../../../data/ticket';
import { AdminOrder } from '../../../../models/admin';
import { AdminApi } from '../../../../services/admin-api';
import { countTickets, formatTickets, ticketWord } from '../../../../utils/tickets';

@Component({
  selector: 'app-order-card',
  imports: [FormField, FormRoot],
  templateUrl: './order-card.html',
  styleUrl: './order-card.scss',
})
export class OrderCard {
  private readonly api = inject(AdminApi);

  readonly order = input.required<AdminOrder>();
  readonly confirmed = output<AdminOrder>();

  protected readonly failed = signal(false);
  private readonly model = linkedSignal<{ paid: number | null }>(() => ({
    paid: this.order().amount,
  }));

  protected readonly paidForm = form(
    this.model,
    (path) => {
      required(path.paid, { message: 'Впиши суму з виписки' });
      min(path.paid, 0.01, { message: 'Сума має бути більшою за нуль' });
    },
    { submission: { action: () => this.confirm() } },
  );

  protected readonly tickets = computed(() => formatTickets(this.order().tickets));

  /** Що отримає людина за вписану суму: «15 квитків, 53 грн донату». */
  protected readonly preview = computed(() => {
    const paid = this.model().paid ?? 0;
    const count = countTickets(paid);
    const rest = Math.round((paid - count * TICKET_PRICE) * 100) / 100;
    const donation = rest > 0 ? `, ${this.money(rest)} грн донату` : '';
    return `${count} ${ticketWord(count)}${donation}`;
  });

  protected money(value: number | undefined): string {
    return (value ?? 0).toLocaleString('uk');
  }

  protected word(count: number): string {
    return ticketWord(count);
  }

  private async confirm(): Promise<void> {
    this.failed.set(false);

    try {
      this.confirmed.emit(await this.api.confirm(this.order().id, this.model().paid!));
    } catch {
      this.failed.set(true);
    }
  }
}
