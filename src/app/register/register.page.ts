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
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { camera } from 'ionicons/icons';
import { Toast } from '../services/toast';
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
  private toast = inject(Toast);

  constructor() {
    addIcons({ camera });
  }

  async takePhoto() {
    try {
      this.photo.set(await this.photoSer.takePhoto());
    } catch {
      // l'utilisateur a fermé la caméra sans prendre de photo : rien à faire
    }
  }

  async submitHandler() {
    if (this.photo() == '') {
      this.toast.show('Veuillez prendre une photo de profil', 'danger');
      return;
    }
    let f = this.registerForm.value;
    try {
      // l'ion-input de type number renvoie une chaîne → Number()
      await this.authService.register(f.email, f.password, f.nom, f.prenom, Number(f.age), this.photo());
      this.toast.show('Inscription réussie', 'success');
      this.router.navigateByUrl('/tabs/movies');
    } catch (error: any) {
      if (error.code == 'auth/email-already-in-use') {
        this.toast.show('Cet email est déjà utilisé', 'danger');
      } else {
        this.toast.show("Erreur lors de l'inscription", 'danger');
      }
    }
  }
}
