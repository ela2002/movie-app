import { inject, Service } from '@angular/core';
import { Router } from '@angular/router';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Firebase } from './firebase';
import { User } from '../models/user.model';

@Service()
export class Auth {
  private firebase = inject(Firebase);
  private router = inject(Router);

  async register(email: string, password: string, nom: string, prenom: string, age: number, photo: string) {
    let credential = await createUserWithEmailAndPassword(this.firebase.auth, email, password);
    let uid = credential.user.uid;

    let user = new User(uid, nom, prenom, age, email, photo, 'user', false, []);
    // Firestore n'accepte que des objets simples, pas une instance de classe → on la copie avec { ... }
    await setDoc(doc(this.firebase.db, 'users', uid), { ...user });
  }

  async login(email: string, password: string) {
    let credential = await signInWithEmailAndPassword(this.firebase.auth, email, password);

    // un compte désactivé par l'admin ne doit pas pouvoir entrer
    let snapshot = await getDoc(doc(this.firebase.db, 'users', credential.user.uid));
    if (snapshot.data()?.['disabled'] == true) {
      await signOut(this.firebase.auth);
      throw new Error('disabled');
    }
  }

  async logout() {
    await signOut(this.firebase.auth);
    this.router.navigateByUrl('/login');
  }

  async isLoggedIn() {
    await this.firebase.auth.authStateReady();
    return this.firebase.auth.currentUser != null;
  }

  getUid() {
    return this.firebase.auth.currentUser!.uid;
  }

  async isAdmin() {
    if (!(await this.isLoggedIn())) {
      return false;
    }
    let snapshot = await getDoc(doc(this.firebase.db, 'users', this.getUid()));
    return snapshot.data()?.['role'] == 'admin';
  }
}
