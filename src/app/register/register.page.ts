import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonLabel,
  IonInput,
  IonButton,
  IonIcon,
  IonText,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { camera } from 'ionicons/icons';
import { Auth } from '../services/auth';
import { Photos } from '../services/photos';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonLabel,
    IonInput,
    IonButton,
    IonIcon,
    IonText,
  ],
})
export class RegisterPage {
  registerForm: FormGroup = new FormGroup({
    nom: new FormControl('', Validators.required),
    prenom: new FormControl('', Validators.required),
    age: new FormControl(null, [Validators.required, Validators.min(1)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    // Firebase refuse les mots de passe de moins de 6 caractères
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
  });
  // signal : la photo arrive après un await, et Angular 22 (OnPush par défaut)
  // ne redessine la page que quand un signal affiché change
  photo = signal('');
  private authService = inject(Auth);
  private photoSer = inject(Photos);
  private router = inject(Router);
  private toastCtrl = inject(ToastController);

  constructor() {
    addIcons({ camera });
  }

  async takePhoto() {
    try {
      this.photo.set(await this.photoSer.takePhoto());
    } catch (error) {
      // l'utilisateur a fermé la caméra sans prendre de photo
      console.log(error);
    }
  }

  async submitHandler() {
    if (this.photo() == '') {
      this.presentToast('Veuillez prendre une photo de profil', 'danger');
      return;
    }
    let f = this.registerForm.value;
    try {
      // l'ion-input de type number renvoie une chaîne → Number()
      await this.authService.register(f.email, f.password, f.nom, f.prenom, Number(f.age), this.photo());
      this.presentToast('Inscription réussie', 'success');
      this.router.navigateByUrl('/tabs/movies');
    } catch (error: any) {
      if (error.code == 'auth/email-already-in-use') {
        this.presentToast('Cet email est déjà utilisé', 'danger');
      } else {
        this.presentToast("Erreur lors de l'inscription", 'danger');
      }
    }
  }

  async presentToast(msg: string, cl: string) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 1500,
      position: 'bottom',
      color: cl,
    });

    await toast.present();
  }
}
