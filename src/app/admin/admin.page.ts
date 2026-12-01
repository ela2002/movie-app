import { Component, inject, OnInit, signal } from '@angular/core';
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
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeCircle } from 'ionicons/icons';
import { Tmdb } from '../services/tmdb';
import { Movies } from '../services/movies';
import { Users } from '../services/users';
import { Firebase } from '../services/firebase';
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
  private firebase = inject(Firebase);
  private toastCtrl = inject(ToastController);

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
    this.currentUid = this.userService.getCurrentUid() ?? '';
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
      this.presentToast(`${user.prenom} ${user.nom} ${disabled ? 'désactivé' : 'réactivé'}`, 'success');
    } catch (error) {
      this.presentToast('Erreur : action réservée à l\'admin', 'danger');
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
      this.presentToast('5 acteurs maximum', 'danger');
    } else if (this.tabActors.indexOf(name) != -1) {
      this.presentToast('Acteur déjà ajouté', 'danger');
    } else {
      this.tabActors = [...this.tabActors, name];
    }
    this.inputActor = '';
  }

  deleteActor(i: number) {
    this.tabActors = this.tabActors.filter((a, index) => index != i);
  }

  async submitHandler() {
    if (this.tabActors.length == 0) {
      this.presentToast('Ajoutez au moins un acteur', 'danger');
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
      this.firebase.auth.currentUser!.uid,
    );
    this.saving.set(true);
    try {
      await this.movieService.createMovie(movie);
      this.presentToast(`${movie.title} ajouté`, 'success');
      this.movieForm.reset({ title: '', year: null, genres: [], posterPath: '', overview: '' });
      this.tabActors = [];
    } catch (error) {
      this.presentToast("Erreur : ajout réservé à l'admin", 'danger');
    }
    this.saving.set(false);
  }

  importMovies() {
    this.importing.set(true);
    this.tmdbService.getPopularMovies().subscribe({
      next: (data) => {
        let total = data.results.length;
        let done = 0;
        let errors = 0;
        let imported = 0;

        // pour chaque film populaire, on récupère son détail (genres + acteurs)
        for (let result of data.results) {
          this.tmdbService.getMovieDetails(result.id).subscribe(async (details) => {
            // un film sans date de sortie fausserait le critère « année » du matching : on l'ignore
            if (details.release_date) {
              let movie = new Movie(
                String(details.id),
                details.id,
                details.title,
                Number(details.release_date.substring(0, 4)), // "2024-05-12" → 2024
                details.poster_path,
                details.overview,
                details.genres.map((g: any) => g.name),
                details.credits.cast.slice(0, 5).map((a: any) => a.name), // les 5 acteurs principaux
                this.firebase.auth.currentUser!.uid,
              );
              try {
                await this.movieService.addMovie(movie);
                imported++;
              } catch (error) {
                // refusé par firestore.rules si l'utilisateur n'est pas admin
                errors++;
              }
            }
            done++;
            // les appels se terminent dans le désordre : on attend le dernier pour afficher le résultat
            if (done == total) {
              this.importing.set(false);
              if (errors > 0) {
                this.presentToast(`${errors} films non importés (réservé à l'admin)`, 'danger');
              } else {
                this.presentToast(`${imported} films importés`, 'success');
              }
            }
          });
        }
      },
      error: () => {
        this.importing.set(false);
        this.presentToast('Erreur TMDB : vérifiez la clé API', 'danger');
      },
    });
  }

  async presentToast(msg: string, cl: string) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 2000,
      position: 'bottom',
      color: cl,
    });

    await toast.present();
  }
}
