import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonItem, IonThumbnail, IonLabel } from '@ionic/angular';
import { Tmdb } from '../../services/tmdb';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movie-item',
  templateUrl: './movie-item.component.html',
  imports: [RouterLink, IonItem, IonThumbnail, IonLabel],
})
export class MovieItemComponent {
  movie = input.required<Movie>(); // le film à afficher, donné par la page parente
  tmdbService = inject(Tmdb);
}
