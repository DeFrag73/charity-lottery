import { turnFrame } from './ticket-turn';

describe('turnFrame', () => {
  it('should put the back exactly in place of the front at the end', () => {
    const end = turnFrame(1, 600, 400);
    expect(end.ticket).toBe('translate(-600.00px) scale(1.0000)');
    expect(end.back).toMatch(/^matrix\(1\.0+, 0\.0+, -?0\.0+, 1\.0+, 600\.0+, 0\.0+\)$/);
    expect(end.backFold).toBe('42.00px');
  });

  it('should start from the folded corner without moving the ticket', () => {
    const start = turnFrame(0, 600, 400);
    expect(start.ticket).toMatch(/^translate\(-?0\.00px\) scale\(1\.0000\)$/);
    expect(start.backFold).toBe('0.00px');
  });
});
