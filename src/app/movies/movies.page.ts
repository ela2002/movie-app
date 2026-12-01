import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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
  IonThumbnail,
  IonLabel,
  IonSpinner,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logOutOutline, settingsOutline } from 'ionicons/icons';
import { Movies } from '../services/movies';
import { Tmdb } from '../services/tmdb';
import { Auth } from '../services/auth';
import { Movie } from '../models/movie.model';

@Component({
  selector: 'app-movies',
  templateUrl: './movies.page.html',
  styleUrls: ['./movies.page.scss'],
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
    IonThumbnail,
    IonLabel,
    IonSpinner,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
  ],
})
export class MoviesPage {
  // signals : la liste arrive après un await (voir CLAUDE.md, Angular 22 OnPush)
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
  tmdbService = inject(Tmdb); // public : utilisé dans le template pour l'URL des affiches
  private authService = inject(Auth);
  private router = inject(Router);

  constructor() {
    addIcons({ logOutOutline, settingsOutline });
  }

  // appelé à chaque fois qu'on revient sur la page (ex. après un import par l'admin),
  // contrairement à ngOnInit qui n'est appelé qu'une fois
  async ionViewWillEnter() {
    this.tabMovies.set(await this.movieService.getMovies());
    this.loading.set(false);
    this.isAdmin.set(await this.authService.isAdmin());
  }

  // minuscules + sans accents : "Etoile" trouve "Étoile"
  private normalize(text: string) {
    return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  // bouton provisoire : il ira dans la page Profil plus tard
  async logout() {
    await this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}
