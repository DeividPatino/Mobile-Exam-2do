import { Injectable } from '@angular/core';
import { collection, getDocs, getFirestore } from 'firebase/firestore';

@Injectable({ providedIn: 'root' })
export class UserService {
  private firestore = getFirestore();

  async getAllUsers(): Promise<any[]> {
    const usersCol = collection(this.firestore, 'users');
    const snap = await getDocs(usersCol);
    return snap.docs.map(doc => doc.data());
  }
}
