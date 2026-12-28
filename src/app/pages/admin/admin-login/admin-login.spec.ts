import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { AdminApi } from '../../../services/admin-api';
import { AdminLogin } from './admin-login';

describe('AdminLogin', () => {
  const login = vi.fn();

  const enter = async (password: string) => {
    TestBed.configureTestingModule({
      imports: [AdminLogin],
      providers: [provideRouter([]), { provide: AdminApi, useValue: { login } }],
    });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(AdminLogin);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const input = element.querySelector('input')!;
    input.value = password;
    input.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    return element.querySelector('[role=alert]')!.textContent;
  };

  beforeEach(() => {
    login.mockReset();
  });

  it('should open the admin area with the right password', async () => {
    login.mockResolvedValue(true);
    await enter('secret');
    expect(login).toHaveBeenCalledWith('secret');
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['/admin']);
  });

  it('should reject a wrong password', async () => {
    login.mockResolvedValue(false);
    expect(await enter('wrong')).toContain('Неправильний пароль');
    expect(TestBed.inject(Router).navigate).not.toHaveBeenCalled();
  });

  it('should show a message when the request fails', async () => {
    login.mockRejectedValue(new Error('offline'));
    expect(await enter('secret')).toContain('Не вдалося увійти');
  });

  it('should ask for an empty password without a request', async () => {
    expect(await enter('')).toContain('Впиши пароль');
    expect(login).not.toHaveBeenCalled();
  });
});
