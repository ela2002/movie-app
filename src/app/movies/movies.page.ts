import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonSpinner,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { settingsOutline } from 'ionicons/icons';
import { Movies } from '../services/movies';
import { Auth } from '../services/auth';
import { MovieItemComponent } from '../components/movie-item/movie-item.component';
import { LogoutButtonComponent } from '../components/logout-button/logout-button.component';
import { Movie } from '../models/movie.model';

@Component({
  selector: 'app-movies',
  templateUrl: './movies.page.html',
  imports: [
    FormsModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonSpinner,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    LogoutButtonComponent,
    MovieItemComponent,
  ],
})
export class MoviesPage implements OnInit {
  // signals : la liste arrive après un await, et Angular 22 (OnPush par défaut) ne redessine la page
  // que quand un signal affiché change
  tabMovies = signal<Movie[]>([]);
  loading = signal(true);
  searchText = signal('');
  selectedGenre = signal(''); // '' = tous les genres
  isAdmin = signal(false); // affiche le bouton Administration

  // computed : recalculé automatiquement quand tabMovies change.
  // Liste des genres sans doublons, triée, pour remplir la liste déroulante
  genres = computed(() => [...new Set(this.tabMovies().flatMap((m) => m.genres))].sort());

  // films affichés = filtrés par titre ET par genre, recalculé à chaque frappe ou changement de genre.
  // Le filtre se fait sur les films déjà chargés : pas de nouvelle requête Firestore
  filteredMovies = computed(() => {
    let search = this.normalize(this.searchText());
    return this.tabMovies().filter(
      (m) =>
        this.normalize(m.title).includes(search) &&
        (this.selectedGenre() == '' || m.genres.includes(this.selectedGenre())),
    );
  });

  private movieService = inject(Movies);
  private authService = inject(Auth);

  constructor() {
    addIcons({ settingsOutline });
  }

  // le rôle ne change pas pendant la session : une seule lecture suffit
  async ngOnInit() {
    this.isAdmin.set(await this.authService.isAdmin());
  }

  // appelé à chaque fois qu'on revient sur la page (ex. après un import par l'admin),
  // contrairement à ngOnInit qui n'est appelé qu'une fois
  async ionViewWillEnter() {
    this.tabMovies.set(await this.movieService.getMovies());
    this.loading.set(false);
  }

  // minuscules + sans accents : "Etoile" trouve "Étoile"
  private normalize(text: string) {
    return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
}
