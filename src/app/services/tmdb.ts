import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Service()
export class Tmdb {
  private http = inject(HttpClient);
  private apiUrl = 'https://api.themoviedb.org/3';


  getPosterUrl(posterPath: string, size: string = 'w342') {
    if (!posterPath) {
      return '';
    }
    if (posterPath.startsWith('http')) {
      return posterPath;
    }
    return `https://image.tmdb.org/t/p/${size}${posterPath}`;
  }

  // une page de 20 films populaires (genres donnés seulement par leurs ids)
  getPopularMovies() {
    return this.http.get<any>(`${this.apiUrl}/movie/popular`, {
      params: { api_key: environment.tmdbApiKey, language: 'fr-FR' },
    });
  }

 
  getGenres() {
    return this.http.get<any>(`${this.apiUrl}/genre/movie/list`, {
      params: { api_key: environment.tmdbApiKey, language: 'fr-FR' },
    });
  }

  getMovieDetails(id: number) {
    return this.http.get<any>(`${this.apiUrl}/movie/${id}`, {
      params: { api_key: environment.tmdbApiKey, language: 'fr-FR', append_to_response: 'credits' },
    });
  }
}
