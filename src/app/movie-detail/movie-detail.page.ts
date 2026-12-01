import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonChip,
  IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { heart, heartOutline } from 'ionicons/icons';
import { Toast } from '../services/toast';
import { Movies } from '../services/movies';
import { Favorites } from '../services/favorites';
import { Tmdb } from '../services/tmdb';
import { Movie } from '../models/movie.model';

@Component({
  selector: 'app-movie-detail',
  templateUrl: './movie-detail.page.html',
  styleUrls: ['./movie-detail.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonChip,
    IonSpinner,
  ],
})
export class MovieDetailPage implements OnInit {
  // undefined = en cours de chargement, null = film introuvable
  selectedMovie = signal<Movie | null | undefined>(undefined);
  isFavorite = signal(false);
  private activatedRoute = inject(ActivatedRoute);
  private movieService = inject(Movies);
  private favoriteService = inject(Favorites);
  private toast = inject(Toast);
  tmdbService = inject(Tmdb);

  constructor() {
    addIcons({ heart, heartOutline });
  }

  async ngOnInit() {
    // l'id vient de l'URL /tabs/movies/:id
    let id = this.activatedRoute.snapshot.paramMap.get('id')!;
    // le film et les favoris ne dépendent pas l'un de l'autre : Promise.all les charge en parallèle
    let [movie, favoriteIds] = await Promise.all([
      this.movieService.getMovieById(id),
      this.favoriteService.getFavoriteIds(),
    ]);
    this.selectedMovie.set(movie);
    // cœur plein si le film est déjà dans la playlist
    this.isFavorite.set(favoriteIds.includes(id));
  }

  async toggleFavorite() {
    let id = this.selectedMovie()!.id;
    if (this.isFavorite()) {
      await this.favoriteService.removeFavorite(id);
      this.isFavorite.set(false);
      this.toast.show('Retiré de ma playlist');
    } else {
      await this.favoriteService.addFavorite(id);
      this.isFavorite.set(true);
      this.toast.show('Ajouté à ma playlist');
    }
  }
}
