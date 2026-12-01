import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonList,
  IonItem,
  IonThumbnail,
  IonLabel,
  IonButton,
  IonIcon,
  IonSpinner,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { heartDislikeOutline } from 'ionicons/icons';
import { Favorites } from '../services/favorites';
import { LogoutButtonComponent } from '../components/logout-button/logout-button.component';
import { Tmdb } from '../services/tmdb';
import { Movie } from '../models/movie.model';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  imports: [
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonList,
    IonItem,
    IonThumbnail,
    IonLabel,
    IonButton,
    IonIcon,
    IonSpinner,
    LogoutButtonComponent,
  ],
})
export class FavoritesPage {
  tabFavorites = signal<Movie[]>([]);
  loading = signal(true);
  private favoriteService = inject(Favorites);
  private toastCtrl = inject(ToastController);
  tmdbService = inject(Tmdb);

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
    const toast = await this.toastCtrl.create({
      message: `${movie.title} retiré de ma playlist`,
      duration: 1500,
      position: 'bottom',
      color: 'primary',
    });
    await toast.present();
  }
}
