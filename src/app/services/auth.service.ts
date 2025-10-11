import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { from, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = getAuth();
  private firestore = getFirestore();

  constructor(private router: Router) {}

  login(email: string, password: string): Observable<User | null> {
    return from(signInWithEmailAndPassword(this.auth, email, password).then(res => res.user));
  }

  register(email: string, password: string, profile: any = {}): Observable<User | null> {
    return from(createUserWithEmailAndPassword(this.auth, email, password).then(async (res) => {
      const user = res.user;
      // Save profile to Firestore
      try {
        const userDocRef = doc(this.firestore as any, 'users', user.uid);
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          ...profile,
          createdAt: new Date()
        });
        console.log('User profile saved to Firestore:', user.uid);
      } catch (e) {
        console.error('Error saving user profile to Firestore', e);
        // rethrow so the caller can handle it
        throw e;
      }
      return user;
    }));
  }

  // Get a user's profile document by uid
  async getUserProfile(uid: string): Promise<any | null> {
    try {
      const ref = doc(this.firestore as any, 'users', uid);
      const snap = await getDoc(ref as any);
      if (snap.exists()) {
        return snap.data();
      }
      return null;
    } catch (e) {
      console.error('Error reading user profile', e);
      throw e;
    }
  }

  // Get profile of currently authenticated user
  async getCurrentUserProfile(): Promise<any | null> {
    const user = this.auth.currentUser;
    if (!user) return null;
    return this.getUserProfile(user.uid);
  }

  // Update user profile (merge fields)
  async updateUserProfile(uid: string, data: any): Promise<void> {
    try {
      const ref = doc(this.firestore as any, 'users', uid);
      // Use updateDoc to only update provided fields
      await updateDoc(ref as any, {
        ...data,
        updatedAt: new Date()
      });
    } catch (e) {
      console.error('Error updating user profile', e);
      throw e;
    }
  }

  logout(): Promise<void> {
    return signOut(this.auth).then(() => {
      this.router.navigate(['/login']);
    });
  }
}
