import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Service()
export class Tmdb {
  private http = inject(HttpClient);
  private apiUrl = 'https://api.themoviedb.org/3';

  // TMDB ne stocke que le chemin de l'affiche ("/abc.jpg") : on ajoute l'adresse du serveur d'images
  getPosterUrl(posterPath: string, size: string = 'w342') {
    return posterPath ? `https://image.tmdb.org/t/p/${size}${posterPath}` : '';
  }

  // une page de 20 films populaires (genres donnés seulement par leurs ids)
  getPopularMovies() {
    return this.http.get<any>(`${this.apiUrl}/movie/popular`, {
      params: { api_key: environment.tmdbApiKey, language: 'fr-FR' },
    });
  }

  // détail d'un film : append_to_response=credits ajoute les acteurs dans la même réponse,
  // ce qui évite un 2e appel à /movie/{id}/credits. On a aussi les noms des genres.
  getMovieDetails(id: number) {
    return this.http.get<any>(`${this.apiUrl}/movie/${id}`, {
      params: { api_key: environment.tmdbApiKey, language: 'fr-FR', append_to_response: 'credits' },
    });
  }
}
