import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logOutOutline } from 'ionicons/icons';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon],
})
export class Tab1Page {
  private authService = inject(Auth);
  private router = inject(Router);

  constructor() {
    addIcons({ logOutOutline });
  }

  // bouton provisoire : il ira dans la page Profil plus tard
  async logout() {
    await this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}
