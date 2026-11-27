export interface Movie {
  id?: string;
  tmdbId?: number;
  title: string;
  year: number;
  posterPath: string;
  overview: string;
  genres: string[];
  actors: string[];
  addedBy?: string;
}
