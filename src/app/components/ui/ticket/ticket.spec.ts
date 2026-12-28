import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Ticket } from './ticket';

describe('Ticket', () => {
  let component: Ticket;
  let fixture: ComponentFixture<Ticket>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ticket],
    }).compileComponents();

    fixture = TestBed.createComponent(Ticket);
    fixture.componentRef.setInput('prize', { place: 1, name: 'Приз', image: '' });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should turn over to the description and back', async () => {
    const host: HTMLElement = fixture.nativeElement;
    document.body.append(host);
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(host.querySelector('.corner')).toBeNull();

    fixture.componentRef.setInput('prize', { name: 'Приз', image: '', description: 'Опис' });
    await fixture.whenStable();
    const ticket = host.querySelector('article')!;
    const open = host.querySelector<HTMLButtonElement>('.front .corner')!;
    const close = host.querySelector<HTMLButtonElement>('.back .corner')!;
    expect(host.querySelector('.back')!.textContent).toContain('Опис');
    expect(ticket.classList).not.toContain('flipped');

    open.focus();
    open.click();
    await fixture.whenStable();
    expect(ticket.classList).toContain('flipped');
    expect(document.activeElement).toBe(close);

    close.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(ticket.classList).not.toContain('flipped');
    expect(document.activeElement).toBe(open);

    ticket.click();
    await fixture.whenStable();
    expect(ticket.classList).toContain('flipped');
    vi.unstubAllGlobals();
  });

  it('should tear only when asked', async () => {
    const host: HTMLElement = fixture.nativeElement;
    expect(host.classList).not.toContain('is-torn');

    fixture.componentRef.setInput('torn', true);
    await fixture.whenStable();
    expect(host.classList).toContain('is-torn');
  });
});
