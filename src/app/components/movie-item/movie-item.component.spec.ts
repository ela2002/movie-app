import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { MovieItemComponent } from './movie-item.component';
import { Movie } from '../../models/movie.model';

describe('MovieItemComponent', () => {
  let component: MovieItemComponent;
  let fixture: ComponentFixture<MovieItemComponent>;

  beforeEach(() => {
    // routerLink a besoin du routeur
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(MovieItemComponent);
    // "movie" est obligatoire (input.required) : on donne un film de test
    fixture.componentRef.setInput('movie', new Movie('1', 1, 'Film test', 2020, '', '', ['Action'], [], ''));
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('affiche le titre, l\'année et les genres', () => {
    let text = fixture.nativeElement.textContent;
    expect(text).toContain('Film test');
    expect(text).toContain('2020 · Action');
  });
});
