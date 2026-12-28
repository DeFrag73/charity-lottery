/**
 * Контури двох частин квитка: цілого і надірваного.
 * В обох однакова кількість точок, тому CSS плавно переводить один в інший.
 */

const NOTCH_STEPS = 6;
const EDGE_STEPS = 10;
const TEETH = 36;
const TOOTH = 6;

/** Розмір загнутого кутика на основній частині, px. Під час надриву він відгинається більше. */
export const FOLD = { whole: 34, torn: 48 };

/** Довжина у відсотках і пікселях. */
type Length = readonly [percent: number, px: number];

interface Part {
  /** Радіус вирізу на кінцях лінії відриву. */
  notch: number;
  /** Наскільки край біля лінії відриву відходить убік. */
  bend: number;
  /** Наскільки опускається кут біля вирізу. */
  dip: number;
  /** Зубчики корінця зсунуті, щоб входити між зубчиками основної частини. */
  shifted: boolean;
  /** Чи загнутий зовнішній кутик угорі. */
  folded: boolean;
  /** Точка на сторінці за відстанню вздовж лінії відриву і вбік від неї. */
  place: (along: Length, across: Length) => readonly [x: Length, y: Length];
}

const fromEnd = ([percent, px]: Length): Length => [100 - percent, -px];
const css = ([percent, px]: Length) => `calc(${+percent.toFixed(2)}% + ${+px.toFixed(2)}px)`;

/** Згин найсильніший на початку надриву і плавно зникає до точки end. */
const fade = (position: number, end: number) => Math.max(0, 1 - position / end) ** 2;

function outline(part: Part, lift: 0 | 1): string {
  const { notch } = part;
  const bend = part.bend * lift;
  const dip = part.dip * lift;
  const points: string[] = [];
  const add = (along: Length, across: Length) =>
    points.push(part.place(along, across).map(css).join(' '));

  const fold = part.folded ? (lift ? FOLD.torn : FOLD.whole) : 0;
  add([100, 0], [100, 0]);
  add([0, fold], [100, 0]);

  for (let i = 0; i <= EDGE_STEPS; i++) {
    const distance = 1 - i / EDGE_STEPS;
    add(
      [0, dip * fade(distance, 0.8)],
      [distance * 100, (notch + bend) * (1 - distance) - fold * distance],
    );
  }

  for (let i = 1; i < NOTCH_STEPS; i++) {
    const angle = (i / NOTCH_STEPS) * (Math.PI / 2);
    add([0, notch * Math.sin(angle) + dip], [0, notch * Math.cos(angle) + bend]);
  }

  for (let i = 0; i <= TEETH * 2; i++) {
    const position = i / (TEETH * 2);
    const tip = (i % 2 === 1) !== part.shifted ? TOOTH : 0;
    add(
      [position * 100, notch * (1 - 2 * position) + dip * (1 - position)],
      [0, bend * fade(position, 0.75) - tip],
    );
  }

  for (let i = 1; i <= NOTCH_STEPS; i++) {
    const angle = (i / NOTCH_STEPS) * (Math.PI / 2);
    add([100, -notch * Math.cos(angle)], [0, notch * Math.sin(angle)]);
  }

  return `polygon(${points.join(', ')})`;
}

/** Фото згинається разом із папером, на якому надруковане. */
function photo(lift: 0 | 1): string {
  const bend = 14 * lift;
  const dip = 9 * lift;
  const points = ['0% 100%', '0% 0%'];
  const add = (x: Length, y: Length) => points.push(`${css(x)} ${css(y)}`);

  for (let i = 1; i <= EDGE_STEPS; i++) {
    const x = i / EDGE_STEPS;
    add([x * 100, -bend * x], [0, dip * fade(1 - x, 0.8)]);
  }
  for (let i = 1; i <= EDGE_STEPS; i++) {
    const y = i / EDGE_STEPS;
    add([100, -bend * fade(y, 1)], [y * 100, dip * (1 - y)]);
  }
  return `polygon(${points.join(', ')})`;
}

const both = (part: Part) => ({ whole: outline(part, 0), torn: outline(part, 1) });

/** Корінець праворуч, надрив іде згори. */
export const WIDE = {
  body: both({
    notch: 17,
    bend: 20,
    dip: 14,
    shifted: false,
    folded: true,
    place: (along, across) => [fromEnd(across), along],
  }),
  stub: both({
    notch: 17,
    bend: 26,
    dip: 16,
    shifted: true,
    folded: false,
    place: (along, across) => [across, along],
  }),
  photo: { whole: photo(0), torn: photo(1) },
};

/** Корінець знизу, надрив іде зліва. */
export const NARROW = {
  body: both({
    notch: 15,
    bend: 9,
    dip: 8,
    shifted: false,
    folded: true,
    place: (along, across) => [along, fromEnd(across)],
  }),
  stub: both({
    notch: 15,
    bend: 18,
    dip: 12,
    shifted: true,
    folded: false,
    place: (along, across) => [along, across],
  }),
};
