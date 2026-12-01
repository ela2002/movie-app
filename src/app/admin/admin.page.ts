import { Component, inject, signal } from '@angular/core';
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
  ToastController,
} from '@ionic/angular';
import { Tmdb } from '../services/tmdb';
import { Movies } from '../services/movies';
import { Firebase } from '../services/firebase';
import { Movie } from '../models/movie.model';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  imports: [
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
  ],
})
export class AdminPage {
  // signal : sa valeur change à la fin d'appels asynchrones (voir register.page.ts)
  importing = signal(false);
  private tmdbService = inject(Tmdb);
  private movieService = inject(Movies);
  private firebase = inject(Firebase);
  private toastCtrl = inject(ToastController);

  constructor() {}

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
