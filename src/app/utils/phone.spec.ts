import { normalizePhone } from './phone';

describe('normalizePhone', () => {
  it.each(['0671234567', '380671234567', '+380671234567', '+38 (067) 123-45-67'])(
    'should bring %s to one format',
    (value) => {
      expect(normalizePhone(value)).toBe('+380671234567');
    },
  );

  it.each(['', '067123456', '06712345678', '+48123456789', 'телефон'])(
    'should reject "%s"',
    (value) => {
      expect(normalizePhone(value)).toBeNull();
    },
  );
});
