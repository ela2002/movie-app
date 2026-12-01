import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonThumbnail,
  IonLabel,
  IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logOutOutline } from 'ionicons/icons';
import { Movies } from '../services/movies';
import { Tmdb } from '../services/tmdb';
import { Auth } from '../services/auth';
import { Movie } from '../models/movie.model';

@Component({
  selector: 'app-movies',
  templateUrl: './movies.page.html',
  styleUrls: ['./movies.page.scss'],
  imports: [
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonThumbnail,
    IonLabel,
    IonSpinner,
  ],
})
export class MoviesPage {
  // signals : la liste arrive après un await (voir CLAUDE.md, Angular 22 OnPush)
  tabMovies = signal<Movie[]>([]);
  loading = signal(true);
  private movieService = inject(Movies);
  tmdbService = inject(Tmdb); // public : utilisé dans le template pour l'URL des affiches
  private authService = inject(Auth);
  private router = inject(Router);

  constructor() {
    addIcons({ logOutOutline });
  }

  // appelé à chaque fois qu'on revient sur la page (ex. après un import par l'admin),
  // contrairement à ngOnInit qui n'est appelé qu'une fois
  async ionViewWillEnter() {
    this.tabMovies.set(await this.movieService.getMovies());
    this.loading.set(false);
  }

  // bouton provisoire : il ira dans la page Profil plus tard
  async logout() {
    await this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}
