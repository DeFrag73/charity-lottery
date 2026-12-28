import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  input,
  OnDestroy,
  signal,
  viewChild,
} from '@angular/core';

import { Prize } from '../../../models/prize';
import { FOLD, NARROW, WIDE } from './ticket-cut';
import { turnFrame } from './ticket-turn';

const TURN_TIME = 1000;

@Component({
  selector: 'app-ticket',
  imports: [],
  templateUrl: './ticket.html',
  styleUrls: [
    './ticket.scss',
    './ticket-paper.scss',
    './ticket-tear.scss',
    './ticket-back.scss',
    './ticket-turn.scss',
  ],
  host: {
    '(keydown.escape)': 'flip(false)',
    '[class.is-torn]': 'torn()',
    '[class.is-turning]': 'turning()',
    '[class.is-turned]': 'turning() || flipped()',
    '[style.--fold]': 'fold.whole',
    '[style.--fold-torn]': 'fold.torn',
    '[style.--wide-body]': 'wide.body.whole',
    '[style.--wide-body-torn]': 'wide.body.torn',
    '[style.--wide-stub]': 'wide.stub.whole',
    '[style.--wide-stub-torn]': 'wide.stub.torn',
    '[style.--wide-photo]': 'wide.photo.whole',
    '[style.--wide-photo-torn]': 'wide.photo.torn',
    '[style.--narrow-body]': 'narrow.body.whole',
    '[style.--narrow-body-torn]': 'narrow.body.torn',
    '[style.--narrow-stub]': 'narrow.stub.whole',
    '[style.--narrow-stub-torn]': 'narrow.stub.torn',
  },
})
export class Ticket implements OnDestroy {
  private readonly injector = inject(Injector);

  readonly prize = input.required<Prize>();
  /** Надірвати квиток без наведення мишки. */
  readonly torn = input(false);

  /** Чи перевернутий квиток на бік з описом. */
  protected readonly flipped = signal(false);
  protected readonly turning = signal(false);

  private progress = 0;
  private frame = 0;
  private lastTime = 0;

  private readonly ticket = viewChild.required<ElementRef<HTMLElement>>('ticket');
  private readonly front = viewChild.required<ElementRef<HTMLElement>>('front');
  private readonly back = viewChild<ElementRef<HTMLElement>>('back');
  private readonly shade = viewChild<ElementRef<HTMLElement>>('shade');

  private readonly openButton = viewChild<ElementRef<HTMLElement>>('openButton');
  private readonly closeButton = viewChild<ElementRef<HTMLElement>>('closeButton');

  protected readonly wide = WIDE;
  protected readonly narrow = NARROW;
  protected readonly fold = { whole: `${FOLD.whole}px`, torn: `${FOLD.torn}px` };

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
  }

  protected flip(flipped: boolean): void {
    if (!this.back() || flipped === this.flipped()) {
      return;
    }
    this.flipped.set(flipped);

    // З клавіатури фокус переходить на кутик видимого боку, щоб не загубитися.
    if (this.ticket().nativeElement.contains(document.activeElement)) {
      const button = flipped ? this.closeButton : this.openButton;
      afterNextRender(() => button()?.nativeElement.focus({ preventScroll: true }), {
        injector: this.injector,
      });
    }

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.progress = flipped ? 1 : 0;
      return;
    }
    if (!this.turning()) {
      this.turning.set(true);
      this.lastTime = performance.now();
      this.paint();
      this.frame = requestAnimationFrame((time) => this.step(time));
    }
  }

  private step(time: number): void {
    const passed = Math.max(0, time - this.lastTime) / TURN_TIME;
    this.lastTime = time;
    this.progress = this.flipped()
      ? Math.min(1, this.progress + passed)
      : Math.max(0, this.progress - passed);

    if (this.progress === (this.flipped() ? 1 : 0)) {
      this.turning.set(false);
      this.clear();
      return;
    }
    this.paint();
    this.frame = requestAnimationFrame((next) => this.step(next));
  }

  private paint(): void {
    const ticket = this.ticket().nativeElement;
    const back = this.back()!.nativeElement;
    const frame = turnFrame(this.progress, ticket.offsetWidth, ticket.offsetHeight);

    ticket.style.transform = frame.ticket;
    this.front().nativeElement.style.clipPath = frame.frontClip;
    back.style.transform = frame.back;
    back.style.clipPath = frame.backClip;
    back.style.setProperty('--fold', frame.backFold);
    const shade = this.shade()!.nativeElement;
    shade.style.transform = frame.shade;
    shade.style.opacity = frame.shadeOpacity;
  }

  /** Нерухомий квиток малює лише CSS. */
  private clear(): void {
    this.ticket().nativeElement.style.transform = '';
    this.front().nativeElement.style.clipPath = '';
    const back = this.back()!.nativeElement;
    back.style.transform = '';
    back.style.clipPath = '';
    back.style.removeProperty('--fold');
  }
}
