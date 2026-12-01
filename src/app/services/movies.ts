import { inject, Service } from '@angular/core';
import { collection, doc, getDoc, getDocs, orderBy, query, setDoc } from 'firebase/firestore';
import { Firebase } from './firebase';
import { Movie } from '../models/movie.model';

@Service()
export class Movies {
  private firebase = inject(Firebase);

  async getMovies() {
    // tous les films, triés par titre
    let snapshot = await getDocs(query(collection(this.firebase.db, 'movies'), orderBy('title')));
    // l'id du document n'est pas dans ses données : on l'ajoute pour pouvoir ouvrir le détail
    return snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as Movie);
  }

  async getMovieById(id: string) {
    let snapshot = await getDoc(doc(this.firebase.db, 'movies', id));
    if (!snapshot.exists()) {
      return null;
    }
    return { ...snapshot.data(), id: snapshot.id } as Movie;
  }

  // film ajouté à la main par l'admin : pas d'id TMDB, Firestore génère un id unique
  async createMovie(movie: Movie) {
    let ref = doc(collection(this.firebase.db, 'movies')); // nouvelle référence avec un id auto
    movie.id = ref.id;
    await setDoc(ref, { ...movie });
  }

  async addMovie(movie: Movie) {
    // l'id du document = l'id du film : réimporter le même film le remplace au lieu de créer un doublon
    await setDoc(doc(this.firebase.db, 'movies', movie.id), { ...movie });
  }
}
