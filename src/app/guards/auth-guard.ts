import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

// protège les onglets : si personne n'est connecté, on renvoie vers la page de connexion
export const authGuard: CanActivateFn = async (route, state) => {
  let authService = inject(Auth);
  let router = inject(Router);

  if (await authService.isLoggedIn()) {
    return true;
  }
  return router.createUrlTree(['/login']);
};
