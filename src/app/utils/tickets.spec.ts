import { countTickets, formatTickets, ticketWord } from './tickets';

describe('tickets', () => {
  it.each([
    [1553, 15],
    [100, 1],
    [99.99, 0],
  ])('should count tickets for %s UAH', (amount, count) => {
    expect(countTickets(amount)).toBe(count);
  });

  it('should join consecutive numbers', () => {
    expect(formatTickets(['001', '002', '003', '007'])).toBe('001–003, 007');
    expect(formatTickets([])).toBe('');
  });

  it.each([
    [1, 'квиток'],
    [3, 'квитки'],
    [11, 'квитків'],
    [21, 'квиток'],
  ])('should choose the word for %s', (count, word) => {
    expect(ticketWord(count)).toBe(word);
  });
});
