import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Prizes } from './prizes';

describe('Prizes', () => {
  let component: Prizes;
  let fixture: ComponentFixture<Prizes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Prizes],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Prizes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
