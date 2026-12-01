import { Component, inject, signal } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonList,
  IonButton,
  IonIcon,
  IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { heartDislikeOutline } from 'ionicons/icons';
import { Toast } from '../services/toast';
import { Favorites } from '../services/favorites';
import { MovieItemComponent } from '../components/movie-item/movie-item.component';
import { LogoutButtonComponent } from '../components/logout-button/logout-button.component';
import { Movie } from '../models/movie.model';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonList,
    IonButton,
    IonIcon,
    IonSpinner,
    LogoutButtonComponent,
    MovieItemComponent,
  ],
})
export class FavoritesPage {
  tabFavorites = signal<Movie[]>([]);
  loading = signal(true);
  private favoriteService = inject(Favorites);
  private toast = inject(Toast);

  constructor() {
    addIcons({ heartDislikeOutline });
  }

  // rechargé à chaque fois qu'on ouvre l'onglet : un film ajouté depuis le détail apparaît tout de suite
  async ionViewWillEnter() {
    this.tabFavorites.set(await this.favoriteService.getFavoriteMovies());
    this.loading.set(false);
  }

  async removeFavorite(event: Event, movie: Movie) {
    // le bouton est dans un ion-item avec routerLink, qu'Ionic transforme en lien <a href>.
    // preventDefault : empêche de suivre le lien ; stopPropagation : le clic ne remonte pas à l'item.
    // Sans ces 2 lignes, le clic ouvrirait aussi le détail du film
    event.preventDefault();
    event.stopPropagation();
    await this.favoriteService.removeFavorite(movie.id);
    this.tabFavorites.set(this.tabFavorites().filter((m) => m.id !== movie.id));
    this.toast.show(`${movie.title} retiré de ma playlist`);
  }
}
