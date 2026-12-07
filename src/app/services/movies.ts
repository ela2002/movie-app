import { inject, Service } from '@angular/core';
import { collection, doc, getDoc, getDocs, orderBy, query, setDoc } from 'firebase/firestore';
import { Firebase } from './firebase';
import { Movie } from '../models/movie.model';

@Service()
export class Movies {
  private firebase = inject(Firebase);

  async getMovies() {
    let snapshot = await getDocs(query(collection(this.firebase.db, 'movies'), orderBy('title')));
    return snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as Movie);
  }

  async getMovieById(id: string) {
    let snapshot = await getDoc(doc(this.firebase.db, 'movies', id));
    if (!snapshot.exists()) {
      return null;
    }
    return { ...snapshot.data(), id: snapshot.id } as Movie;
  }

  async createMovie(movie: Movie) {
    let ref = doc(collection(this.firebase.db, 'movies')); // nouvelle référence avec un id auto
    movie.id = ref.id;
    await setDoc(ref, { ...movie });
  }

  async addMovie(movie: Movie) {
    await setDoc(doc(this.firebase.db, 'movies', movie.id), { ...movie });
  }
}
