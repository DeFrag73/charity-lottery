/**
 * Перевертання квитка, як паперового: лінія згину йде від загнутого кутика
 * через увесь квиток, а загорнута частина лягає зверху зворотним боком.
 */

const START_ANGLE = Math.PI / 4;
/** Відстань від кутика до лінії згину на початку, px: рівно по загнутому кутику. */
const START_DEPTH = 24;
/** Розмір загнутого кутика на звороті, px. */
const BACK_FOLD = 42;
/** Запас, щоб контур накрив увесь квиток із виступами. */
const FAR = 3000;

export interface TurnFrame {
  ticket: string;
  frontClip: string;
  back: string;
  backClip: string;
  shade: string;
  shadeOpacity: string;
  backFold: string;
}

const px = (value: number) => `${value.toFixed(2)}px`;
const smooth = (value: number) => value * value * (3 - 2 * value);

/** Півплощина від лінії через точку (x, y) у напрямку (nx, ny). */
function halfPlane(x: number, y: number, nx: number, ny: number): string {
  const corners = [
    [x - ny * FAR, y + nx * FAR],
    [x + ny * FAR, y - nx * FAR],
    [x + (ny + nx) * FAR, y + (ny - nx) * FAR],
    [x + (nx - ny) * FAR, y + (ny + nx) * FAR],
  ];
  return `polygon(${corners.map((corner) => corner.map(px).join(' ')).join(', ')})`;
}

/** Вигляд квитка в мить progress: 0 видно лице, 1 видно зворот. */
export function turnFrame(progress: number, width: number, height: number): TurnFrame {
  const passed = smooth(progress);
  // Спершу папір загинається навскоси, а під кінець вирівнюється.
  const angle = START_ANGLE * (1 - passed) ** 0.8;
  const nx = Math.cos(angle);
  const ny = Math.sin(angle);
  const depth = START_DEPTH + (width * nx + height * ny - START_DEPTH) * passed;

  const shift = -width * passed ** 2;
  const lift = 1 + 0.05 * Math.sin(Math.PI * progress);

  // Точка звороту, віддзеркалена через лінію згину.
  const matrix = [
    2 * nx * nx - 1,
    2 * nx * ny,
    -2 * nx * ny,
    1 - 2 * ny * ny,
    width * (1 - 2 * nx * nx) + 2 * depth * nx,
    2 * depth * ny - 2 * width * nx * ny,
  ];
  // Наприкінці папір розрівнюється: тінь згину зникає, а кутик загинається.
  const settled = smooth(Math.max(0, (progress - 0.7) / 0.3));
  const foldX = width - depth * nx;
  const foldY = depth * ny;

  return {
    ticket: `translate(${px(shift)}) scale(${lift.toFixed(4)})`,
    frontClip: halfPlane(depth * nx, depth * ny, nx, ny),
    back: `matrix(${matrix.map((value) => value.toFixed(5)).join(', ')})`,
    backClip: halfPlane(foldX, foldY, nx, -ny),
    shade: `translate(${px(foldX)}, ${px(foldY)}) rotate(${(-angle).toFixed(4)}rad) translateY(-50%)`,
    shadeOpacity: (1 - settled).toFixed(3),
    backFold: px(BACK_FOLD * settled),
  };
}
