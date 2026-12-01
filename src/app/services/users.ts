import { inject, Service } from '@angular/core';
import { collection, doc, getDocs, orderBy, query, updateDoc } from 'firebase/firestore';
import { Firebase } from './firebase';
import { User } from '../models/user.model';

@Service()
export class Users {
  private firebase = inject(Firebase);

  // tous les utilisateurs, triés par nom (liste de l'admin, et plus tard le matching)
  async getUsers() {
    let snapshot = await getDocs(query(collection(this.firebase.db, 'users'), orderBy('nom')));
    return snapshot.docs.map((d) => d.data() as User);
  }

  // on ne supprime jamais un utilisateur : on le désactive (il ne peut plus se connecter).
  // Autorisé seulement pour l'admin par firestore.rules (un utilisateur ne peut pas changer son "disabled")
  async setDisabled(uid: string, disabled: boolean) {
    await updateDoc(doc(this.firebase.db, 'users', uid), { disabled: disabled });
  }

  getCurrentUid() {
    return this.firebase.auth.currentUser?.uid;
  }
}
