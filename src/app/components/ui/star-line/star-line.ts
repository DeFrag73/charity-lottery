import { AfterViewInit, Component, DestroyRef, inject, input, output, signal } from '@angular/core';

type Point = [x: number, y: number];

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

interface Letter {
  char: string;
  transform: string;
  color: string;
}

const PHRASE = 'ВИГРАЙ СВІЙ ПРИЗ';
const PHRASE_LETTERS = 14;
const PHRASE_GAPS = 6;
const STAR_SIZE = 500;
const DEFAULT_INK = '#78142C';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

@Component({
  selector: 'app-star-line',
  imports: [],
  templateUrl: './star-line.html',
  styleUrl: './star-line.scss',
})
export class StarLine implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);

  /** Елемент, всередині якого лінія шукає опорні блоки (data-line) і кольори (data-ink). */
  readonly root = input.required<HTMLElement>();

  /** Номер квитка, повз який зараз летить зірка, або null. */
  readonly passing = output<number | null>();

  protected readonly letters = signal<Letter[]>([]);
  protected readonly lit = signal(0);
  protected readonly starTransform = signal('scale(0)');

  private path?: SVGPathElement;
  private pathLength = 0;
  private letterGap = 0;
  private letterY: number[] = [];
  private stops: Box[] = [];
  private passingStop: number | null = null;
  private startY = 0;
  private endY = 0;
  private heroSize = 0;
  private roadSize = 0;
  private ticketSize = 0;

  private tipY: number | null = null;
  private frame = 0;
  private buildFrame = 0;
  private reducedMotion = false;

  ngAfterViewInit(): void {
    const onScroll = () => this.requestStep();
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(this.buildFrame);
      this.buildFrame = requestAnimationFrame(() => this.build());
    });

    observer.observe(this.root());
    window.addEventListener('scroll', onScroll, { passive: true });

    this.destroyRef.onDestroy(() => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(this.frame);
      cancelAnimationFrame(this.buildFrame);
    });
  }

  private build(): void {
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const small = innerWidth < 760;
    const seat = this.boxOf('seat');
    const hand = this.boxOf('hand');

    this.stops = this.boxes('[data-line="stop"]');
    const points = this.roadPoints(small);

    this.startY = (seat.top + seat.bottom) / 2;
    this.endY = points[points.length - 1][1];

    this.path = this.createPath(points);
    this.pathLength = this.path.getTotalLength();
    this.placeLetters(small ? 16.5 : 20.5);

    const width = this.root().offsetWidth;
    this.heroSize = small
      ? Math.min(width * 0.58, seat.height * 0.9)
      : Math.min(seat.width * 1.02, seat.height * 0.98, 560);
    this.roadSize = small ? 50 : 98;
    this.ticketSize = hand.width * 0.2;

    this.tipY = null;
    this.requestStep();
  }

  private boxes(selector: string): Box[] {
    const origin = this.root().getBoundingClientRect();

    return Array.from(this.root().querySelectorAll(selector), (element) => {
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left - origin.left,
        right: rect.right - origin.left,
        top: rect.top - origin.top,
        bottom: rect.bottom - origin.top,
        width: rect.width,
        height: rect.height,
      };
    });
  }

  private boxOf(name: string): Box {
    return this.boxes(`[data-line="${name}"]`)[0];
  }

  /** Точки дороги: герой → історія → повз кожен квиток → квиток у руці. */
  private roadPoints(small: boolean): Point[] {
    const width = this.root().offsetWidth;
    const seat = this.boxOf('seat');
    const story = this.boxOf('story');
    const hand = this.boxOf('hand');
    const stops = this.stops;
    const seatY = (seat.top + seat.bottom) / 2;
    const storyX = small ? width - 30 : Math.min(width * 0.76, width / 2 + 400);

    const points: Point[] = [
      [width + 40, Math.max(seatY - seat.height * (small ? 0.42 : 0.5), 50)],
      [(seat.left + seat.right) / 2, seatY],
      ...(small
        ? [[storyX, story.top + story.height * 0.5] as Point]
        : [
            [storyX, story.top + story.height * 0.14] as Point,
            [storyX + 30, story.top + story.height * 0.36] as Point,
          ]),
      [width * (small ? 0.42 : 0.52), story.bottom - story.height * (small ? 0.2 : 0.24)],
    ];

    if (small) {
      const intro = this.boxOf('intro');
      points.push([width - 26, (intro.top + intro.bottom) / 2]);
    }

    stops.forEach((stop, index) => {
      if (small && index === stops.length - 1) {
        points.push([width - 26, this.boxOf('extra').top + 6]);
      }

      const ticketOnLeft = index % 2 === 0;
      const from = ticketOnLeft ? stop.right : 0;
      const to = ticketOnLeft ? width : stop.left;
      const offset = small ? 28 : Math.min((to - from) / 2, 300);
      const x = ticketOnLeft ? Math.min(from + offset, width - 22) : Math.max(to - offset, 22);

      // Одна точка на квиток: зірка огинає його однією плавною дугою.
      points.push([x, (stop.top + stop.bottom) / 2]);
    });

    if (small) {
      const cta = this.boxOf('cta');
      points.push([width - 26, (cta.top + cta.bottom) / 2]);
    }

    points.push([hand.left + hand.width * 0.44, hand.top - hand.height * 0.105]);
    return points;
  }

  private createPath(points: Point[]): SVGPathElement {
    const width = this.root().offsetWidth;
    let d = `M${points[0]}`;

    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x, y] = points[i];

      if (i === 1) {
        d += `C${x0 - (x0 - x) * 0.45} ${y0} ${x + (x0 - x) * 0.12} ${y - (y - y0) * 0.5} ${x} ${y}`;
      } else {
        const pull = (y - y0) * (Math.abs(x - x0) > width * 0.25 ? 0.55 : 0.45);
        d += `C${x0} ${y0 + pull} ${x} ${y - pull} ${x} ${y}`;
      }
    }

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    return path;
  }

  private placeLetters(step: number): void {
    const path = this.path!;
    const chars = this.lineChars(this.pathLength / step);
    const inks = this.boxes('[data-ink]');
    const colors = Array.from(
      this.root().querySelectorAll<HTMLElement>('[data-ink]'),
      (element) => element.dataset['ink']!,
    );

    this.letterGap = this.pathLength / chars.length;
    this.letterY = [];

    const letters = chars.map((char, index) => {
      const at = (index + 0.5) * this.letterGap;
      const point = path.getPointAtLength(at);
      const next = path.getPointAtLength(Math.min(this.pathLength, at + 2));
      const previous = path.getPointAtLength(Math.max(0, at - 2));
      const angle = (Math.atan2(next.y - previous.y, next.x - previous.x) * 180) / Math.PI;
      const ink = colors
        .filter((_, i) => point.y >= inks[i].top - 8 && point.y <= inks[i].bottom + 8)
        .at(-1);

      this.letterY.push(point.y);
      return {
        char,
        transform: `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${angle.toFixed(1)})`,
        color: ink ?? DEFAULT_INK,
      };
    });

    this.letters.set(letters);
  }

  /** Розтягує фразу на всю довжину лінії: ВВВИИИГГГ… */
  private lineChars(capacity: number): string[] {
    const cycles = Math.max(1, Math.round(capacity / (PHRASE_LETTERS * 7 + PHRASE_GAPS)));
    const repeat = Math.max(4, Math.floor((capacity / cycles - PHRASE_GAPS) / PHRASE_LETTERS));
    const cycle = [...PHRASE].map((char) => char.repeat(char === ' ' ? 2 : repeat)).join('') + '  ';

    return [...cycle.repeat(cycles)];
  }

  private requestStep(): void {
    if (!this.frame && this.path) {
      this.frame = requestAnimationFrame(() => this.step());
    }
  }

  private step(): void {
    this.frame = 0;

    const target = this.targetY();
    const firstY = this.letterY[0];
    this.tipY ??= this.reducedMotion || scrollY > 40 ? Math.max(firstY, target) : firstY;

    const distance = target - this.tipY;
    const flyingIn = this.tipY < this.startY - 1 && target <= this.startY + 1;
    this.tipY =
      this.reducedMotion || Math.abs(distance) < 0.6
        ? target
        : this.tipY + distance * (flyingIn ? 0.045 : 0.13);

    this.placeStar(this.tipY);
    this.updatePassing(this.tipY);

    if (this.tipY !== target) {
      this.requestStep();
    }
  }

  private updatePassing(tipY: number): void {
    const index = this.stops.findIndex(
      ({ top, bottom, height }) => tipY > top + height * 0.15 && tipY < bottom,
    );
    const stop = index < 0 ? null : index;

    if (stop !== this.passingStop) {
      this.passingStop = stop;
      this.passing.emit(stop);
    }
  }

  private targetY(): number {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    if (scrollY >= maxScroll - 3) {
      return this.endY;
    }

    const wanted = Math.min(scrollY + innerHeight * 0.62, this.startY + scrollY * 1.5);
    return Math.min(this.endY, Math.max(this.startY, wanted));
  }

  private placeStar(tipY: number): void {
    const next = this.nextLetter(tipY);
    const fromY = next ? this.letterY[next - 1] : this.letterY[0];
    const part = next ? clamp((tipY - fromY) / (this.letterY[next] - fromY || 1), 0, 1) : 0;
    const at = tipY >= this.endY - 1 ? this.pathLength : (next - 0.5 + part) * this.letterGap;
    const { x, y } = this.path!.getPointAtLength(at);

    const leaving = clamp((tipY - this.startY) / (innerHeight * 0.55), 0, 1);
    const shrink = 1 - (1 - leaving) ** 3;
    const landing = clamp(1 - (this.endY - tipY) / 260, 0, 1);
    const size =
      this.heroSize +
      (this.roadSize - this.heroSize) * shrink +
      (this.ticketSize - this.roadSize) * landing;
    const angle = leaving * (1 - landing) * Math.sin(tipY / 170) * 16 - landing * 17;

    this.lit.set(next);
    this.starTransform.set(
      `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(size / STAR_SIZE).toFixed(4)}) rotate(${angle.toFixed(1)}deg)`,
    );
  }

  /** Номер першої літери, до якої зірка ще не дійшла. */
  private nextLetter(tipY: number): number {
    let low = 0;
    let high = this.letterY.length - 1;

    while (low < high) {
      const middle = (low + high) >> 1;
      if (this.letterY[middle] < tipY) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    return low;
  }
}
