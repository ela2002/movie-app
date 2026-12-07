import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const authGuard: CanActivateFn = async () => {
  let authService = inject(Auth);
  let router = inject(Router);

  if (await authService.isLoggedIn()) {
    return true;
  }
  return router.createUrlTree(['/login']);
};
