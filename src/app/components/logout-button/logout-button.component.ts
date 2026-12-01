import { Component, inject } from '@angular/core';
import { IonButtons, IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logOutOutline } from 'ionicons/icons';
import { Auth } from '../../services/auth';

// bouton de déconnexion réutilisable : écrit une seule fois, ajouté dans l'en-tête de chaque onglet
// avec <app-logout-button slot="end"></app-logout-button>
@Component({
  selector: 'app-logout-button',
  templateUrl: './logout-button.component.html',
  styleUrls: ['./logout-button.component.scss'],
  imports: [IonButtons, IonButton, IonIcon],
})
export class LogoutButtonComponent {
  authService = inject(Auth);

  constructor() {
    addIcons({ logOutOutline });
  }
}
