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
    // 1. création du compte (email / mot de passe) dans Firebase Authentication
    let credential = await createUserWithEmailAndPassword(this.firebase.auth, email, password);
    let uid = credential.user.uid;

    // 2. création du profil dans Firestore, avec l'uid comme id du document.
    // role 'user' et disabled false sont obligatoires d'après firestore.rules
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

  // utilisé par le bouton de déconnexion des 3 onglets : on le met ici pour ne pas répéter le code
  async logout() {
    await signOut(this.firebase.auth);
    this.router.navigateByUrl('/login');
  }

  async isLoggedIn() {
    // au démarrage de l'app, Firebase met un instant à retrouver la session sauvegardée :
    // sans cette attente, currentUser serait null alors que l'utilisateur est connecté
    await this.firebase.auth.authStateReady();
    return this.firebase.auth.currentUser != null;
  }

  // uid de l'utilisateur connecté (les pages et services qui en ont besoin passent tous par ici)
  getUid() {
    return this.firebase.auth.currentUser!.uid;
  }

  async isAdmin() {
    if (!(await this.isLoggedIn())) {
      return false;
    }
    // le rôle est dans le document Firestore de l'utilisateur (mis à la main dans la console)
    let snapshot = await getDoc(doc(this.firebase.db, 'users', this.getUid()));
    return snapshot.data()?.['role'] == 'admin';
  }
}
