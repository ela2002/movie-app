import { inject, Service } from '@angular/core';
import { ToastController } from '@ionic/angular';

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
