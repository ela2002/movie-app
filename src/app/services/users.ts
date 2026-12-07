import { inject, Service } from '@angular/core';
import { collection, doc, getDocs, orderBy, query, updateDoc } from 'firebase/firestore';
import { Firebase } from './firebase';
import { User } from '../models/user.model';

@Service()
export class Users {
  private firebase = inject(Firebase);

  async getUsers() {
    let snapshot = await getDocs(query(collection(this.firebase.db, 'users'), orderBy('nom')));
    return snapshot.docs.map((d) => d.data() as User);
  }


  async setDisabled(uid: string, disabled: boolean) {
    await updateDoc(doc(this.firebase.db, 'users', uid), { disabled: disabled });
  }
}
