import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  resource,
  signal,
  viewChild,
} from '@angular/core';

import { PRIZES } from '../../../data/prizes';
import { Winner } from '../../../models/admin';
import { Prize } from '../../../models/prize';
import { AdminApi } from '../../../services/admin-api';
import { ticketWord } from '../../../utils/tickets';

const SPIN_TIME = 3200;
const SHORT_SPIN_TIME = 500;

@Component({
  selector: 'app-admin-draw',
  imports: [],
  templateUrl: './admin-draw.html',
  styleUrl: './admin-draw.scss',
})
export class AdminDraw {
  private readonly api = inject(AdminApi);
  private readonly injector = inject(Injector);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly doneButton = viewChild<ElementRef<HTMLButtonElement>>('done');

  protected readonly state = resource({ loader: () => this.api.drawState() });
  protected readonly failed = signal(false);
  protected readonly busy = signal(false);
  protected readonly current = signal<Prize | null>(null);
  protected readonly winner = signal<Winner | null>(null);
  protected readonly number = signal('');

  /** Розігруємо з останнього місця до першого. */
  protected readonly rows = computed(() => {
    const winners = this.state.hasValue() ? this.state.value().winners : [];
    return [...PRIZES]
      .reverse()
      .map((prize) => ({ prize, winner: winners.find((item) => item.place === prize.place) }));
  });
  protected readonly next = computed(() => this.rows().find((row) => !row.winner)?.prize);

  protected readonly burst = Array.from({ length: 26 }, (_, i) => {
    const angle = (i / 26) * 2 * Math.PI;
    const radius = 30 + ((i * 17) % 26);
    return {
      size: `${22 + ((i * 13) % 44)}px`,
      x: `${(Math.cos(angle) * radius * 1.5).toFixed(1)}vmax`,
      y: `${(Math.sin(angle) * radius).toFixed(1)}vmax`,
      delay: `${(i % 5) * 50}ms`,
    };
  });

  private spinTimer = 0;
  private readonly destroyRef = inject(DestroyRef);

  protected word(count: number): string {
    return ticketWord(count);
  }

  protected async draw(prize: Prize): Promise<void> {
    if (this.busy()) {
      return;
    }

    const time = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? SHORT_SPIN_TIME
      : SPIN_TIME;

    this.busy.set(true);
    this.failed.set(false);
    this.winner.set(null);
    this.current.set(prize);
    this.dialog().nativeElement.showModal();
    this.spin(performance.now(), time);

    try {
      const [winner] = await Promise.all([
        this.api.draw(prize.place!),
        new Promise((resolve) => setTimeout(resolve, time)),
      ]);
      this.number.set(winner.ticket);
      this.winner.set(winner);
      afterNextRender(() => this.doneButton()?.nativeElement.focus(), { injector: this.injector });
    } catch {
      this.failed.set(true);
      this.dialog().nativeElement.close();
    } finally {
      clearTimeout(this.spinTimer);
      this.busy.set(false);
      this.state.reload();
    }
  }

  /** Лише анімація: випадкові номери на екрані, справжній дає бек. */
  private spin(start: number, time: number): void {
    const total = this.state.value()?.ticketCount ?? 1;
    const part = Math.min(1, (performance.now() - start) / time);

    this.number.set(String(1 + Math.floor(Math.random() * total)).padStart(3, '0'));
    if (this.destroyRef.destroyed) {
      return;
    }
    this.spinTimer = window.setTimeout(() => this.spin(start, time), 45 + 260 * part ** 4);
  }
}
