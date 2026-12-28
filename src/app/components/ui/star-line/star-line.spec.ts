import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StarLine } from './star-line';

describe('StarLine', () => {
  let component: StarLine;
  let fixture: ComponentFixture<StarLine>;

  beforeEach(async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );

    await TestBed.configureTestingModule({
      imports: [StarLine],
    }).compileComponents();

    fixture = TestBed.createComponent(StarLine);
    fixture.componentRef.setInput('root', document.createElement('main'));
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
