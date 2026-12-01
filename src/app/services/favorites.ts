import { inject, Service } from '@angular/core';
import { arrayRemove, arrayUnion, doc, getDoc, updateDoc } from 'firebase/firestore';
import { Firebase } from './firebase';
import { Movies } from './movies';
import { Movie } from '../models/movie.model';

@Service()
export class Favorites {
  private firebase = inject(Firebase);
  private movieService = inject(Movies);

  // document Firestore de l'utilisateur connecté (les favoris sont dans users/{uid}.favorites)
  private userDoc() {
    return doc(this.firebase.db, 'users', this.firebase.auth.currentUser!.uid);
  }

  async getFavoriteIds(): Promise<string[]> {
    let snapshot = await getDoc(this.userDoc());
    return snapshot.data()?.['favorites'] ?? [];
  }

  async addFavorite(movieId: string) {
    // arrayUnion ajoute l'id seulement s'il n'est pas déjà dans le tableau (pas de doublon)
    await updateDoc(this.userDoc(), { favorites: arrayUnion(movieId) });
  }

  async removeFavorite(movieId: string) {
    await updateDoc(this.userDoc(), { favorites: arrayRemove(movieId) });
  }

  async getFavoriteMovies() {
    let ids = await this.getFavoriteIds();
    // on charge les films en parallèle ; un film supprimé de la base renvoie null → on l'enlève
    let movies = await Promise.all(ids.map((id) => this.movieService.getMovieById(id)));
    return movies.filter((m) => m != null) as Movie[];
  }
}
