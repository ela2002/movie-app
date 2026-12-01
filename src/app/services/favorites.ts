import { inject, Service } from '@angular/core';
import { arrayRemove, arrayUnion, doc, getDoc, updateDoc } from 'firebase/firestore';
import { Firebase } from './firebase';
import { Movies } from './movies';
import { Auth } from './auth';

@Service()
export class Favorites {
  private firebase = inject(Firebase);
  private movieService = inject(Movies);
  private authService = inject(Auth);

  // document Firestore de l'utilisateur connecté (les favoris sont dans users/{uid}.favorites)
  private userDoc() {
    return doc(this.firebase.db, 'users', this.authService.getUid());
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
    // 1 seule lecture de la collection "movies" (au lieu d'une lecture par film favori),
    // puis on garde les favoris. Un film supprimé de la base n'est simplement pas trouvé
    let movies = await this.movieService.getMovies();
    return movies.filter((m) => ids.includes(m.id));
  }
}
