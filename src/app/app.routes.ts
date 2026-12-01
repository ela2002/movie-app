import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  {
    path: 'tabs',
    loadComponent: () => import('./tabs/tabs.page').then((m) => m.TabsPage),
    // le guard sur le parent protège aussi tous les onglets
    canActivate: [authGuard],
    // les pages des onglets s'affichent à l'intérieur de TabsPage
    children: [
      {
        path: 'movies',
        loadComponent: () => import('./movies/movies.page').then((m) => m.MoviesPage),
      },
      {
        // détail d'un film : l'id est lu dans l'URL (ex. /tabs/movies/550)
        path: 'movies/:id',
        loadComponent: () => import('./movie-detail/movie-detail.page').then((m) => m.MovieDetailPage),
      },
      {
        path: 'favorites',
        loadComponent: () => import('./favorites/favorites.page').then((m) => m.FavoritesPage),
      },
      {
        path: 'matching',
        loadComponent: () => import('./matching/matching.page').then((m) => m.MatchingPage),
      },
      {
        path: '',
        redirectTo: '/tabs/movies',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/movies',
    pathMatch: 'full',
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin.page').then((m) => m.AdminPage),
    // réservé aux admins (le guard vérifie aussi que l'utilisateur est connecté)
    canActivate: [adminGuard],
  },
];
