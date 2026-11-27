import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {

  // initialisation de Firebase une seule fois pour toute l'application
  app = initializeApp(environment.firebaseConfig);
  auth = getAuth(this.app);
  db = getFirestore(this.app);

  constructor() { }
}
