import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../../app.routes';

describe('Admin', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });
  afterEach(() => sessionStorage.clear());

  it.each(['/admin', '/admin/draw'])('should send a guest from %s to login', async (url) => {
    await RouterTestingHarness.create(url);
    expect(TestBed.inject(Router).url).toBe('/admin/login');
  });

  it('should close the admin area after logout', async () => {
    sessionStorage.setItem('test-admin', 'yes');
    const harness = await RouterTestingHarness.create('/admin');
    expect(TestBed.inject(Router).url).toBe('/admin');

    harness.routeNativeElement!.querySelector<HTMLButtonElement>('header button')!.click();
    await harness.fixture.whenStable();
    await harness.navigateByUrl('/admin/draw');
    expect(TestBed.inject(Router).url).toBe('/admin/login');
  });
});
