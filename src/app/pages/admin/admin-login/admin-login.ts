import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';

import { AdminApi } from '../../../services/admin-api';

@Component({
  selector: 'app-admin-login',
  imports: [FormField, FormRoot, RouterLink],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.scss',
})
export class AdminLogin {
  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);

  private readonly model = signal({ password: '' });
  protected readonly error = signal('');

  protected readonly loginForm = form(
    this.model,
    (path) => {
      required(path.password, { message: 'Впиши пароль' });
    },
    {
      submission: {
        action: () => this.login(),
        onInvalid: (field) => field.password().focusBoundControl(),
      },
    },
  );

  private async login(): Promise<void> {
    this.error.set('');

    try {
      if (await this.api.login(this.model().password)) {
        await this.router.navigate(['/admin']);
      } else {
        this.error.set('Неправильний пароль');
      }
    } catch {
      this.error.set('Не вдалося увійти. Перевір інтернет і спробуй ще раз.');
    }
  }
}
