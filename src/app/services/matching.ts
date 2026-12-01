import { inject, Service } from '@angular/core';
import { Users } from './users';
import { Movies } from './movies';
import { Auth } from './auth';
import { Movie } from '../models/movie.model';
import { Match } from '../models/match.model';

// score = 0.25·S_films + 0.30·S_genres + 0.25·S_acteurs + 0.20·S_années (chaque S entre 0 et 1)
// Les genres pèsent le plus : deux personnes peuvent aimer les mêmes genres sans avoir vu les mêmes films
const WEIGHT_FILMS = 0.25;
const WEIGHT_GENRES = 0.3;
const WEIGHT_ACTORS = 0.25;
const WEIGHT_YEARS = 0.2;
// seuil de l'énoncé : le taux de correspondance doit DÉPASSER 75 % (strictement supérieur)
export const MIN_SCORE = 0.75;

@Service()
export class Matching {
  private userService = inject(Users);
  private movieService = inject(Movies);
  private authService = inject(Auth);

  // coefficient de recouvrement : éléments communs / taille de la PLUS PETITE liste (sans doublons).
  // « Quelle part de mes goûts se retrouve chez l'autre ? » : 2 films favoris tous les deux présents
  // dans une playlist de 18 films → 2/2 = 1.
  // On l'a préféré à Jaccard (communs / total) qui pénalise les playlists de tailles différentes :
  // avec Jaccard, le même exemple donne 2/18 = 0.11 et presque personne ne dépassait 75 %.
  // Limite : quelqu'un qui met presque tous les films en favoris « contient » les goûts de tout le monde.
  overlap(a: string[], b: string[]) {
    let setA = new Set(a);
    let setB = new Set(b);
    let smallest = Math.min(setA.size, setB.size);
    if (smallest == 0) {
      return 0; // une des deux listes est vide : rien à comparer
    }
    let common = [...setA].filter((x) => setB.has(x)).length;
    return common / smallest;
  }

  // nombre de fois que chaque genre apparaît dans les films favoris. Ex. { Action: 2, Drame: 1 }
  genreFrequencies(movies: Movie[]) {
    let freq: { [genre: string]: number } = {};
    for (let movie of movies) {
      for (let genre of movie.genres) {
        freq[genre] = (freq[genre] ?? 0) + 1;
      }
    }
    return freq;
  }

  // similarité cosinus : compare les « proportions » de genres, pas le nombre de films.
  // Quelqu'un qui a 2 films d'action et 1 drame ressemble à 100 % à quelqu'un qui en a 4 et 2
  cosine(freqA: { [genre: string]: number }, freqB: { [genre: string]: number }) {
    let dot = 0;
    for (let genre in freqA) {
      dot += freqA[genre] * (freqB[genre] ?? 0);
    }
    let normA = Math.sqrt(Object.values(freqA).reduce((sum, x) => sum + x * x, 0));
    let normB = Math.sqrt(Object.values(freqB).reduce((sum, x) => sum + x * x, 0));
    if (normA == 0 || normB == 0) {
      return 0;
    }
    return dot / (normA * normB);
  }

  // années : 1 − écart entre les moyennes / 50, jamais en dessous de 0.
  // Ex. moyennes 2000 et 2010 → 1 − 10/50 = 0.8 ; 50 ans d'écart ou plus → 0
  yearSimilarity(yearsA: number[], yearsB: number[]) {
    if (yearsA.length == 0 || yearsB.length == 0) {
      return 0;
    }
    let avgA = yearsA.reduce((sum, y) => sum + y, 0) / yearsA.length;
    let avgB = yearsB.reduce((sum, y) => sum + y, 0) / yearsB.length;
    return Math.max(0, 1 - Math.abs(avgA - avgB) / 50);
  }

  // score complet entre deux listes de films favoris
  computeScore(moviesA: Movie[], moviesB: Movie[]) {
    let films = this.overlap(
      moviesA.map((m) => m.id),
      moviesB.map((m) => m.id),
    );
    let genres = this.cosine(this.genreFrequencies(moviesA), this.genreFrequencies(moviesB));
    let actors = this.overlap(
      moviesA.flatMap((m) => m.actors),
      moviesB.flatMap((m) => m.actors),
    );
    let years = this.yearSimilarity(
      moviesA.map((m) => m.year),
      moviesB.map((m) => m.year),
    );
    let total = WEIGHT_FILMS * films + WEIGHT_GENRES * genres + WEIGHT_ACTORS * actors + WEIGHT_YEARS * years;
    return { total, films, genres, actors, years };
  }

  // utilisateurs compatibles avec l'utilisateur connecté (score > 75 %), du plus compatible au moins compatible
  async getMatches() {
    let uid = this.authService.getUid();
    let users = await this.userService.getUsers();
    let allMovies = await this.movieService.getMovies();

    // dictionnaire id → film, pour retrouver vite les films favoris de chacun
    let moviesById = new Map(allMovies.map((m) => [m.id, m] as [string, Movie]));
    let favoriteMovies = (ids: string[]) =>
      (ids ?? []).map((id) => moviesById.get(id)).filter((m) => m != undefined) as Movie[];

    let me = users.find((u) => u.uid == uid);
    if (!me) {
      return [];
    }
    let myMovies = favoriteMovies(me.favorites);

    let matches: Match[] = [];
    for (let other of users) {
      // pas soi-même, pas les comptes désactivés
      if (other.uid == uid || other.disabled) {
        continue;
      }
      let s = this.computeScore(myMovies, favoriteMovies(other.favorites));
      if (s.total > MIN_SCORE) {
        matches.push(new Match(other, s.total, s.films, s.genres, s.actors, s.years));
      }
    }
    return matches.sort((a, b) => b.total - a.total);
  }
}
