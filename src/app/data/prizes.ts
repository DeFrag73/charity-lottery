import { Prize } from '../models/prize';

export const PRIZES: Prize[] = [
  { place: 1, name: 'Instax Mini 12', note: 'голубий', image: 'images/prizes/instax.webp' },
  { place: 2, name: 'Telegram Premium', image: 'images/prizes/telegram-premium.webp' },
  {
    place: 3,
    name: 'Повербанк з дисплеєм',
    note: '20 000 мАг, 20 Вт',
    image: 'images/prizes/powerbank.webp',
  },
  { place: 4, name: 'Ящик мандаринів', image: 'images/prizes/mandarins.webp' },
];

export const EXTRA_PRIZE: Prize = {
  name: 'Тому, хто купить найбільше квитків',
  note: 'Квитки однієї людини рахуємо разом за номером телефону.',
  image: 'images/prizes/extra.webp',
};
