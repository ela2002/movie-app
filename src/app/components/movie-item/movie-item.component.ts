import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonItem, IonThumbnail, IonLabel } from '@ionic/angular';
import { Tmdb } from '../../services/tmdb';
import { Movie } from '../../models/movie.model';

// un film dans une liste (affiche, titre, année et genres), cliquable vers son détail.
// Utilisé par "Films" et "Ma playlist" : <app-movie-item [movie]="movie"></app-movie-item>
// Ce qu'on met entre les balises (ex. un bouton slot="end") est ajouté dans l'item (<ng-content>)
@Component({
  selector: 'app-movie-item',
  templateUrl: './movie-item.component.html',
  styleUrls: ['./movie-item.component.scss'],
  imports: [RouterLink, IonItem, IonThumbnail, IonLabel],
})
export class MovieItemComponent {
  movie = input.required<Movie>(); // le film à afficher, donné par la page parente
  tmdbService = inject(Tmdb);
}
