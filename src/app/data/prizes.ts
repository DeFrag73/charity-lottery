import { Prize } from '../models/prize';

export const PRIZES: Prize[] = [
  {
    place: 1,
    name: 'Instax Mini 12',
    note: 'голубий',
    image: 'images/prizes/instax.webp',
    description:
      'Лотова дружина озирнулась і застигла. Тут так само, тільки замість солі буде гарне фото.',
  },
  {
    place: 2,
    name: 'Telegram Premium',
    image: 'images/prizes/telegram-premium.webp',
    description:
      'Без реклами в каналах. А голосове від лідера на сім хвилин можна прочитати, а не терпіти, як Йов.',
  },
  {
    place: 3,
    name: 'Повербанк з дисплеєм',
    note: '20 000 мАг, 20 Вт',
    image: 'images/prizes/powerbank.webp',
    description:
      'Мудрі діви мали запас олії, а в тебе буде запас на 20 000 мАг. Телефон не згасне навіть на нічній молитві.',
  },
  {
    place: 4,
    name: 'Ящик мандаринів',
    image: 'images/prizes/mandarins.webp',
    description:
      'П’ять хлібів і дві риби нагодували п’ять тисяч. Перевір, на скількох вистачить ящика мандаринів.',
  },
];

export const EXTRA_PRIZE: Prize = {
  name: 'Тому, хто купить найбільше квитків',
  note: 'Квитки однієї людини рахуємо разом за номером телефону.',
  image: 'images/prizes/extra.webp',
  description:
    'Що в коробці, відкриється лише обраному. Точніше, тому, хто купить найбільше квитків: віра без діл мертва.',
};
