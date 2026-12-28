import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawState, Winner } from '../../../models/admin';
import { AdminApi } from '../../../services/admin-api';
import { AdminDraw } from './admin-draw';

describe('AdminDraw', () => {
  let fixture: ComponentFixture<AdminDraw>;
  let element: HTMLElement;
  let state: DrawState;
  const draw = vi.fn();
  const close = vi.fn();

  const button = () => element.querySelector<HTMLButtonElement>('button.btn:not(.au)')!;
  const open = async () => {
    fixture = TestBed.createComponent(AdminDraw);
    element = fixture.nativeElement;
    await fixture.whenStable();
  };

  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = close.mockReset();
    state = { ticketCount: 9, winners: [], topBuyers: [] };
    draw.mockReset().mockImplementation(async (place: number) => {
      const winner: Winner = { place, ticket: '007', name: 'Оля' };
      state = { ...state, winners: [...state.winners, winner] };
      return winner;
    });
    TestBed.configureTestingModule({
      imports: [AdminDraw],
      providers: [{ provide: AdminApi, useValue: { drawState: async () => state, draw } }],
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('should start from place 4 and show the winner chosen by the server', async () => {
    await open();
    expect(button().textContent).toContain('Розіграти 4 місце');

    button().click();
    button().click();
    await vi.waitFor(
      () => expect(element.querySelector('.say')!.textContent).toContain('Квиток 007, Оля'),
      { timeout: 3000 },
    );
    await fixture.whenStable();
    expect(draw).toHaveBeenCalledExactlyOnceWith(4);
    expect(element.querySelector('.number')!.textContent).toBe('007');
    expect(button().textContent).toContain('Розіграти 3 місце');
  });

  it('should show a message when the draw fails', async () => {
    draw.mockRejectedValue(new Error('offline'));
    await open();
    button().click();
    await vi.waitFor(() =>
      expect(element.querySelector('.failed')!.textContent).toContain('Не вдалося'),
    );
    expect(close).toHaveBeenCalled();
  });

  it('should not draw without paid tickets', async () => {
    state.ticketCount = 0;
    await open();
    expect(button().disabled).toBe(true);
  });

  it('should show everyone with the same highest ticket count', async () => {
    state.topBuyers = [
      { name: 'Оля', phoneEnd: '0001', count: 5 },
      { name: 'Іван', phoneEnd: '0002', count: 5 },
    ];
    await open();
    expect(element.querySelectorAll('.buyer').length).toBe(2);
    expect(element.querySelector('section')!.textContent).toContain('Кількість однакова');
  });
});
