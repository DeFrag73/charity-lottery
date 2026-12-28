import { Component, computed, inject, resource, signal } from '@angular/core';

import { AdminOrder } from '../../../models/admin';
import { AdminApi } from '../../../services/admin-api';
import { OrderCard } from './order-card/order-card';

@Component({
  selector: 'app-admin-orders',
  imports: [OrderCard],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.scss',
})
export class AdminOrders {
  private readonly api = inject(AdminApi);

  protected readonly orders = resource({ loader: () => this.api.orders() });
  protected readonly status = signal<AdminOrder['status']>('pending');
  protected readonly message = signal('');

  private readonly all = computed(() => (this.orders.hasValue() ? this.orders.value() : []));
  protected readonly pending = computed(() => this.all().filter((o) => o.status === 'pending'));
  protected readonly confirmed = computed(() => this.all().filter((o) => o.status === 'confirmed'));
  protected readonly visible = computed(() =>
    this.status() === 'pending' ? this.pending() : this.confirmed(),
  );

  protected onConfirmed(order: AdminOrder): void {
    this.orders.update((list) => list?.map((item) => (item.id === order.id ? order : item)));
    this.message.set(`Заявку ${order.id} підтверджено`);
  }
}
