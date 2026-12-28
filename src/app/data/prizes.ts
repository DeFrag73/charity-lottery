import { Prize } from '../models/prize';

export const PRIZES: Prize[] = [
  {
    place: 1,
    name: 'Instax Mini 12',
    note: 'голубий',
    image: 'images/prizes/instax.webp',
    description:
      'Камера миттєвого друку: натискаєш кнопку і за кілька хвилин тримаєш готове фото в руках. Є дзеркальце для селфі.',
  },
  {
    place: 2,
    name: 'Telegram Premium',
    image: 'images/prizes/telegram-premium.webp',
    description: 'Телеграм без реклами в каналах, голосові текстом і ексклюзивні стікери.',
  },
  {
    place: 3,
    name: 'Повербанк з дисплеєм',
    note: '20 000 мАг, 20 Вт',
    image: 'images/prizes/powerbank.webp',
    description:
      'Вистачить, щоб зарядити телефон кілька разів. На дисплеї видно, скільки заряду лишилось.',
  },
  {
    place: 4,
    name: 'Ящик мандаринів',
    image: 'images/prizes/mandarins.webp',
    description: 'Цілий ящик новорічного настрою. Вистачить і собі, і друзям, і рідним.',
  },
];

export const EXTRA_PRIZE: Prize = {
  name: 'Тому, хто купить найбільше квитків',
  note: 'Квитки однієї людини рахуємо разом за номером телефону.',
  image: 'images/prizes/extra.webp',
  description:
    'Що в коробці, поки секрет. Цей приз не розігруємо випадково: його отримає людина, яка купить найбільше квитків.',
};
