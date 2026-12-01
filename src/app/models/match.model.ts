import { User } from './user.model';

// résultat du matching avec un autre utilisateur : le score total et le détail par critère (entre 0 et 1)
export class Match {
  constructor(
    public user: User,
    public total: number,
    public films: number,
    public genres: number,
    public actors: number,
    public years: number,
  ) {}
}
