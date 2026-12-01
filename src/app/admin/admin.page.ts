import { Component, inject, OnInit, signal } from '@angular/core';
import { forkJoin, switchMap } from 'rxjs';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonSpinner,
  IonNote,
  IonLabel,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonChip,
  IonIcon,
  IonText,
  IonList,
  IonItem,
  IonAvatar,
  IonBadge,
  AlertController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeCircle } from 'ionicons/icons';
import { Toast } from '../services/toast';
import { Tmdb } from '../services/tmdb';
import { Movies } from '../services/movies';
import { Users } from '../services/users';
import { Auth } from '../services/auth';
import { Movie } from '../models/movie.model';
import { User } from '../models/user.model';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  imports: [
    ReactiveFormsModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonSpinner,
    IonNote,
    IonLabel,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonChip,
    IonIcon,
    IonText,
    IonList,
    IonItem,
    IonAvatar,
    IonBadge,
  ],
})
export class AdminPage implements OnInit {
  // signals : leur valeur change à la fin d'appels asynchrones (voir CLAUDE.md)
  importing = signal(false);
  saving = signal(false);
  genresList = signal<string[]>([]);
  tabUsers = signal<User[]>([]);
  currentUid = '';

  // formulaire d'ajout d'un film (Reactive Form, comme add-course du TP2)
  movieForm: FormGroup = new FormGroup({
    title: new FormControl('', Validators.required),
    year: new FormControl(null, [Validators.required, Validators.min(1888), Validators.max(2100)]),
    genres: new FormControl<string[]>([], Validators.required), // un tableau vide est refusé par required
    posterPath: new FormControl(''),
    overview: new FormControl(''),
  });
  // acteurs : ajoutés un par un sous forme de chips (comme les mots-clés du TP2)
  inputActor: string = '';
  tabActors: string[] = [];

  private tmdbService = inject(Tmdb);
  private movieService = inject(Movies);
  private userService = inject(Users);
  private alertCtrl = inject(AlertController);
  private authService = inject(Auth);
  private toast = inject(Toast);

  constructor() {
    addIcons({ closeCircle });
  }

  ngOnInit() {
    // liste des genres pour la liste déroulante du formulaire
    this.tmdbService.getGenres().subscribe((data) => {
      this.genresList.set(data.genres.map((g: any) => g.name));
    });
    this.loadUsers();
  }

  async loadUsers() {
    // l'admin ne doit pas pouvoir se désactiver lui-même (il ne pourrait plus se connecter)
    this.currentUid = this.authService.getUid();
    this.tabUsers.set(await this.userService.getUsers());
  }

  // confirmation avant de désactiver (comme deleteHandler du TP2)
  async disableHandler(user: User) {
    const alert = await this.alertCtrl.create({
      header: 'Confirmation',
      message: `Êtes-vous sûr de vouloir désactiver ${user.prenom} ${user.nom} ? Il ne pourra plus se connecter.`,
      buttons: [
        {
          text: 'Oui',
          handler: () => {
            this.setDisabled(user, true);
          },
        },
        'Non',
      ],
    });

    await alert.present();
  }

  async setDisabled(user: User, disabled: boolean) {
    try {
      await this.userService.setDisabled(user.uid, disabled);
      // on met à jour la liste affichée sans tout recharger
      this.tabUsers.set(this.tabUsers().map((u) => (u.uid == user.uid ? { ...u, disabled: disabled } : u)));
      this.toast.show(`${user.prenom} ${user.nom} ${disabled ? 'désactivé' : 'réactivé'}`, 'success');
    } catch (error) {
      this.toast.show('Erreur : action réservée à l\'admin', 'danger');
    }
  }

  addActor(event?: Event) {
    // Entrée dans un champ d'un formulaire valide envoie le formulaire (comportement du navigateur) :
    // preventDefault l'empêche, sinon le film serait enregistré avant d'avoir fini la liste des acteurs
    event?.preventDefault();
    let name = this.inputActor.trim();
    if (name == '') {
      return;
    }
    if (this.tabActors.length >= 5) {
      // même règle que l'import : on garde 5 acteurs principaux
      this.toast.show('5 acteurs maximum', 'danger');
    } else if (this.tabActors.indexOf(name) != -1) {
      this.toast.show('Acteur déjà ajouté', 'danger');
    } else {
      this.tabActors = [...this.tabActors, name];
    }
    this.inputActor = '';
  }

  deleteActor(i: number) {
    this.tabActors = this.tabActors.filter((_, index) => index != i);
  }

  async submitHandler() {
    if (this.tabActors.length == 0) {
      this.toast.show('Ajoutez au moins un acteur', 'danger');
      return;
    }
    let f = this.movieForm.value;
    let movie = new Movie(
      '', // l'id sera généré par Firestore
      0, // pas d'id TMDB : film ajouté à la main
      f.title.trim(),
      Number(f.year), // l'ion-input de type number renvoie une chaîne
      f.posterPath.trim(),
      f.overview.trim(),
      f.genres,
      this.tabActors,
      this.authService.getUid(),
    );
    this.saving.set(true);
    try {
      await this.movieService.createMovie(movie);
      this.toast.show(`${movie.title} ajouté`, 'success');
      this.movieForm.reset({ title: '', year: null, genres: [], posterPath: '', overview: '' });
      this.tabActors = [];
    } catch (error) {
      this.toast.show("Erreur : ajout réservé à l'admin", 'danger');
    }
    this.saving.set(false);
  }

  importMovies() {
    this.importing.set(true);
    this.tmdbService
      .getPopularMovies()
      .pipe(
        // switchMap : une fois la liste reçue, on enchaîne sur le détail de chaque film (genres + acteurs).
        // forkJoin : lance les 20 appels en parallèle et attend qu'ils soient TOUS terminés
        switchMap((data) => forkJoin(data.results.map((m: any) => this.tmdbService.getMovieDetails(m.id)))),
      )
      .subscribe({
        next: (details) => this.saveImportedMovies(details as any[]),
        error: () => {
          this.importing.set(false);
          this.toast.show('Erreur TMDB : vérifiez la clé API', 'danger');
        },
      });
  }

  private async saveImportedMovies(details: any[]) {
    let movies = details
      // un film sans date de sortie fausserait le critère « année » du matching : on l'ignore
      .filter((d) => d.release_date)
      .map(
        (d) =>
          new Movie(
            String(d.id),
            d.id,
            d.title,
            Number(d.release_date.substring(0, 4)), // "2024-05-12" → 2024
            d.poster_path,
            d.overview,
            d.genres.map((g: any) => g.name),
            d.credits.cast.slice(0, 5).map((a: any) => a.name), // les 5 acteurs principaux
            this.authService.getUid(),
          ),
      );
    // allSettled : on essaie d'enregistrer tous les films, même si certains sont refusés
    // (firestore.rules refuse l'écriture si l'utilisateur n'est pas admin)
    let results = await Promise.allSettled(movies.map((m) => this.movieService.addMovie(m)));
    let errors = results.filter((r) => r.status == 'rejected').length;
    this.importing.set(false);
    if (errors > 0) {
      this.toast.show(`${errors} films non importés (réservé à l'admin)`, 'danger');
    } else {
      this.toast.show(`${movies.length} films importés`, 'success');
    }
  }
}
