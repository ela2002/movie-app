import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const adminGuard: CanActivateFn = async () => {
  let authService = inject(Auth);
  let router = inject(Router);

  if (await authService.isAdmin()) {
    return true;
  }
  if (await authService.isLoggedIn()) {
    return router.createUrlTree(['/tabs/movies']);
  }
  return router.createUrlTree(['/login']);
};
