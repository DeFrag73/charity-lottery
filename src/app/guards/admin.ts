import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AdminApi } from '../services/admin-api';

export const adminGuard: CanActivateFn = () =>
  inject(AdminApi).loggedIn() || inject(Router).createUrlTree(['/admin/login']);
