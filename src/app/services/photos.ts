import { Service } from '@angular/core';
import { Camera } from '@capacitor/camera';

@Service()
export class Photos {
  async takePhoto() {
    let photo = await Camera.takePhoto({
      quality: 50,
      targetWidth: 300,
    });
    return await this.resizeToBase64(photo.webPath!);
  }

  // pas de Firebase Storage : la photo est stockée en texte (base64) dans Firestore.
  // On la réduit à 300 px de large car un document Firestore ne peut pas dépasser 1 Mo
  // (et dans le navigateur, targetWidth est ignoré)
  private resizeToBase64(webPath: string): Promise<string> {
    return new Promise((resolve) => {
      let img = new Image();
      img.onload = () => {
        let canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = (img.height * 300) / img.width;
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.5));
      };
      img.src = webPath;
    });
  }
}
