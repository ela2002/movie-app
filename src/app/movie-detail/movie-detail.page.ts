import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonChip,
  IonSpinner,
} from '@ionic/angular';
import { Movies } from '../services/movies';
import { Tmdb } from '../services/tmdb';
import { Movie } from '../models/movie.model';

@Component({
  selector: 'app-movie-detail',
  templateUrl: './movie-detail.page.html',
  styleUrls: ['./movie-detail.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, IonChip, IonSpinner],
})
export class MovieDetailPage implements OnInit {
  // undefined = en cours de chargement, null = film introuvable
  selectedMovie = signal<Movie | null | undefined>(undefined);
  private activatedRoute = inject(ActivatedRoute);
  private movieService = inject(Movies);
  tmdbService = inject(Tmdb);

  async ngOnInit() {
    // l'id vient de l'URL /tabs/movies/:id
    let id = this.activatedRoute.snapshot.paramMap.get('id')!;
    this.selectedMovie.set(await this.movieService.getMovieById(id));
  }
}
