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
