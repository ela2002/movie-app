import { Component, inject, OnInit } from '@angular/core';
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
  ToastController,
} from '@ionic/angular';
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
export class LoginPage implements OnInit {
  loginForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', Validators.required),
  });
  private authService = inject(Auth);
  private router = inject(Router);
  private toastCtrl = inject(ToastController);

  constructor() {}

  ngOnInit() {}

  async submitHandler() {
    let f = this.loginForm.value;
    try {
      await this.authService.login(f.email, f.password);
      this.loginForm.reset();
      this.router.navigateByUrl('/tabs/tab1');
    } catch (error: any) {
      if (error.message == 'disabled') {
        this.presentToast('Compte désactivé', 'danger');
      } else {
        // Firebase renvoie la même erreur pour un email inconnu ou un mauvais mot de passe
        this.presentToast('Email ou mot de passe incorrect', 'danger');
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
