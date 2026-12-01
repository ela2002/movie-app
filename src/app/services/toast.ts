import { inject, Service } from '@angular/core';
import { ToastController } from '@ionic/angular';

// petit message en bas de l'écran, écrit une seule fois pour toutes les pages :
// this.toast.show('Film ajouté', 'success')
@Service()
export class Toast {
  private toastCtrl = inject(ToastController);

  async show(message: string, color: string = 'primary') {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 2000,
      position: 'bottom',
      color: color,
    });
    await toast.present();
  }
}
