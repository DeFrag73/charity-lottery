import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AdminApi } from '../../services/admin-api';

@Component({
  selector: 'app-admin',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin {
  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);

  protected logout(): void {
    this.api.logout();
    this.router.navigate(['/admin/login']);
  }
}
