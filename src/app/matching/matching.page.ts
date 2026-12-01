import { Component, inject, signal } from '@angular/core';
import { PercentPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonAvatar,
  IonBadge,
  IonProgressBar,
  IonSpinner,
  IonButton,
} from '@ionic/angular';
import { Matching, MIN_SCORE } from '../services/matching';
import { Favorites } from '../services/favorites';
import { LogoutButtonComponent } from '../components/logout-button/logout-button.component';
import { Match } from '../models/match.model';

@Component({
  selector: 'app-matching',
  templateUrl: './matching.page.html',
  styleUrls: ['./matching.page.scss'],
  imports: [
    PercentPipe,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonAvatar,
    IonBadge,
    IonProgressBar,
    IonSpinner,
    IonButton,
    LogoutButtonComponent,
  ],
})
export class MatchingPage {
  tabMatches = signal<Match[]>([]);
  loading = signal(true);
  favoritesCount = signal(0);
  minScore = MIN_SCORE; // affiché dans le texte d'explication

  private matchingService = inject(Matching);
  private favoriteService = inject(Favorites);

  // recalculé à chaque fois qu'on ouvre l'onglet : la playlist a pu changer entre-temps
  async ionViewWillEnter() {
    this.loading.set(true);
    // les deux chargements sont indépendants : en parallèle avec Promise.all
    let [favoriteIds, matches] = await Promise.all([
      this.favoriteService.getFavoriteIds(),
      this.matchingService.getMatches(),
    ]);
    this.favoritesCount.set(favoriteIds.length);
    this.tabMatches.set(matches);
    this.loading.set(false);
  }
}
