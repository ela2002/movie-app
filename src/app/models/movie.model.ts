export class Movie {
  constructor(
    public id: string, // id du document Firestore
    public tmdbId: number,
    public title: string,
    public year: number,
    public posterPath: string,
    public overview: string,
    public genres: string[],
    public actors: string[],
    public addedBy: string,
  ) {}
}
