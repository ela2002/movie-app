import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

// protège l'espace admin : un utilisateur normal est renvoyé vers la liste des films.
// Ce n'est que du confort d'affichage : la vraie sécurité, ce sont les règles Firestore
// (un non-admin ne peut pas écrire dans "movies" même s'il contourne ce guard)
export const adminGuard: CanActivateFn = async (route, state) => {
  let authService = inject(Auth);
  let router = inject(Router);

  if (await authService.isAdmin()) {
    return true;
  }
  // pas connecté → connexion ; connecté mais pas admin → liste des films
  if (await authService.isLoggedIn()) {
    return router.createUrlTree(['/tabs/movies']);
  }
  return router.createUrlTree(['/login']);
};
