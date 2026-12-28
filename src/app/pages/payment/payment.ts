import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TICKET_PRICE } from '../../data/ticket';
import { Orders } from '../../services/orders';

@Component({
  selector: 'app-payment',
  imports: [RouterLink],
  templateUrl: './payment.html',
  styleUrl: './payment.scss',
})
export class Payment {
  private readonly orders = inject(Orders);

  readonly id = input.required<string>();

  protected readonly price = TICKET_PRICE;
  protected readonly copyState = signal<'idle' | 'done' | 'failed'>('idle');

  protected readonly order = resource({
    params: () => this.id(),
    loader: ({ params }) => this.orders.get(params),
  });

  protected readonly amount = computed(() =>
    this.order.hasValue() ? this.order.value()?.amount.toLocaleString('uk') : '',
  );

  protected async copyNumber(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.id());
      this.copyState.set('done');
    } catch {
      this.copyState.set('failed');
    }
  }
}
