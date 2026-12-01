import { TestBed } from '@angular/core/testing';
import { Matching, MIN_SCORE } from './matching';
import { Movie } from '../models/movie.model';

// petit film de test : seuls id, année, genres et acteurs comptent pour le matching
function movie(id: string, year: number, genres: string[], actors: string[]) {
  return new Movie(id, 0, 'Film ' + id, year, '', '', genres, actors, '');
}

describe('Matching', () => {
  let service: Matching;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Matching);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('overlap', () => {
    it('2 communs, plus petite liste de 3 → 2/3', () => {
      expect(service.overlap(['a', 'b', 'c'], ['b', 'c', 'd', 'e'])).toBeCloseTo(2 / 3);
    });
    it('petite playlist entièrement contenue dans une grande → 1 (la taille ne pénalise pas)', () => {
      expect(service.overlap(['a', 'b'], ['a', 'b', 'c', 'd', 'e', 'f'])).toBe(1);
    });
    it('symétrique : l\'ordre des listes ne change rien', () => {
      expect(service.overlap(['a', 'b', 'c', 'd'], ['a', 'x'])).toBe(service.overlap(['a', 'x'], ['a', 'b', 'c', 'd']));
    });
    it('listes identiques → 1', () => {
      expect(service.overlap(['a', 'b'], ['b', 'a'])).toBe(1);
    });
    it('rien en commun → 0', () => {
      expect(service.overlap(['a'], ['b'])).toBe(0);
    });
    it('les doublons ne comptent qu\'une fois', () => {
      expect(service.overlap(['a', 'a', 'b'], ['a', 'b'])).toBe(1);
    });
    it('une liste vide → 0 (pas de division par zéro)', () => {
      expect(service.overlap([], ['a'])).toBe(0);
    });
  });

  describe('cosine (genres)', () => {
    it('mêmes proportions → 1, même avec plus de films', () => {
      expect(service.cosine({ Action: 2, Drame: 1 }, { Action: 4, Drame: 2 })).toBeCloseTo(1);
    });
    it('aucun genre commun → 0', () => {
      expect(service.cosine({ Action: 3 }, { Drame: 2 })).toBe(0);
    });
    it('cas calculé à la main : (2·1 + 1·2) / (√5·√5) = 0.8', () => {
      expect(service.cosine({ Action: 2, Drame: 1 }, { Action: 1, Drame: 2 })).toBeCloseTo(0.8);
    });
    it('un utilisateur sans genre → 0', () => {
      expect(service.cosine({}, { Action: 1 })).toBe(0);
    });
  });

  describe('genreFrequencies', () => {
    it('compte chaque genre sur tous les films', () => {
      let movies = [movie('1', 2000, ['Action', 'Drame'], []), movie('2', 2000, ['Action'], [])];
      expect(service.genreFrequencies(movies)).toEqual({ Action: 2, Drame: 1 });
    });
  });

  describe('yearSimilarity', () => {
    it('moyennes 2000 et 2010 → 1 − 10/50 = 0.8', () => {
      expect(service.yearSimilarity([1990, 2010], [2010])).toBeCloseTo(0.8);
    });
    it('mêmes années → 1', () => {
      expect(service.yearSimilarity([2020], [2020])).toBe(1);
    });
    it('50 ans ou plus d\'écart → 0 (jamais négatif)', () => {
      expect(service.yearSimilarity([1950], [2020])).toBe(0);
    });
    it('pas de film → 0', () => {
      expect(service.yearSimilarity([], [2020])).toBe(0);
    });
  });

  describe('computeScore', () => {
    let a = movie('1', 2020, ['Action', 'Aventure'], ['Acteur1', 'Acteur2']);
    let b = movie('2', 2022, ['Action', 'Science-Fiction'], ['Acteur2', 'Acteur3']);
    let c = movie('3', 1980, ['Drame'], ['Acteur4']);

    it('mêmes favoris → 100 %', () => {
      let s = service.computeScore([a, b], [b, a]);
      expect(s.total).toBeCloseTo(1);
      expect(s.films).toBe(1);
      expect(s.actors).toBe(1);
    });

    it('rien en commun et 41 ans d\'écart → seule l\'année compte un peu', () => {
      let s = service.computeScore([a], [c]);
      expect(s.films).toBe(0);
      expect(s.genres).toBe(0);
      expect(s.actors).toBe(0);
      // 1 − 40/50 = 0.2 → total = 0.20 × 0.2 = 0.04
      expect(s.years).toBeCloseTo(0.2);
      expect(s.total).toBeCloseTo(0.04);
    });

    it('applique bien les poids 0.25 / 0.30 / 0.25 / 0.20', () => {
      let s = service.computeScore([a], [a, b]);
      let expected = 0.25 * s.films + 0.3 * s.genres + 0.25 * s.actors + 0.2 * s.years;
      expect(s.total).toBeCloseTo(expected);
      // [a] est entièrement contenu dans [a, b] → films 1/1 et acteurs 2/2
      expect(s.films).toBe(1);
      expect(s.actors).toBe(1);
    });

    it('un utilisateur sans favori → 0 (pas d\'erreur)', () => {
      expect(service.computeScore([], [a]).total).toBe(0);
    });

    it('le seuil de l\'énoncé est 75 %', () => {
      expect(MIN_SCORE).toBe(0.75);
    });
  });
});
