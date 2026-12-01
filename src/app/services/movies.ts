import { inject, Service } from '@angular/core';
import { doc, setDoc } from 'firebase/firestore';
import { Firebase } from './firebase';
import { Movie } from '../models/movie.model';

@Service()
export class Movies {
  private firebase = inject(Firebase);

  async addMovie(movie: Movie) {
    // l'id du document = l'id du film : réimporter le même film le remplace au lieu de créer un doublon
    await setDoc(doc(this.firebase.db, 'movies', movie.id), { ...movie });
  }
}
