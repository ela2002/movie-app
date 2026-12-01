import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonLabel,
  IonInput,
  IonButton,
  IonText,
} from '@ionic/angular';
import { Toast } from '../services/toast';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardContent,
    IonLabel,
    IonInput,
    IonButton,
    IonText,
  ],
})
export class LoginPage {
  loginForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', Validators.required),
  });
  private authService = inject(Auth);
  private router = inject(Router);
  private toast = inject(Toast);

  constructor() {}

  async submitHandler() {
    let f = this.loginForm.value;
    try {
      await this.authService.login(f.email, f.password);
      this.loginForm.reset();
      this.router.navigateByUrl('/tabs/movies');
    } catch (error: any) {
      if (error.message == 'disabled') {
        this.toast.show('Compte désactivé', 'danger');
      } else {
        // Firebase renvoie la même erreur pour un email inconnu ou un mauvais mot de passe
        this.toast.show('Email ou mot de passe incorrect', 'danger');
      }
    }
  }
}
