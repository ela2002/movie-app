import { inject, Service } from '@angular/core';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Firebase } from './firebase';
import { User } from '../models/user.model';

@Service()
export class Auth {
  private firebase = inject(Firebase);

  async register(email: string, password: string, nom: string, prenom: string, age: number, photo: string) {
    // 1. création du compte (email / mot de passe) dans Firebase Authentication
    let credential = await createUserWithEmailAndPassword(this.firebase.auth, email, password);
    let uid = credential.user.uid;

    // 2. création du profil dans Firestore, avec l'uid comme id du document.
    // role 'user' et disabled false sont obligatoires d'après firestore.rules
    let user = new User(uid, nom, prenom, age, email, photo, 'user', false, []);
    // Firestore n'accepte que des objets simples, pas une instance de classe → on la copie avec { ... }
    await setDoc(doc(this.firebase.db, 'users', uid), { ...user });
  }
}
