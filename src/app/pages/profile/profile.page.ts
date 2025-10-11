import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { AlertController, LoadingController } from '@ionic/angular';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false,
})
export class ProfilePage implements OnInit {
  userData: {
    nombre: string;
    apellido: string;
    pais: string;
    avatarUrl?: string | null;
    passions: string[];
    photos: string[];
  } = {
    nombre: '',
    apellido: '',
    pais: '',
    avatarUrl: null,
    passions: [],
    photos: [],
  };
  newPassion: string = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private supabase: SupabaseService
  ) { }

  async ngOnInit() {
    // Cargar perfil actual
    const profile = await this.authService.getCurrentUserProfile();
    if (profile) {
      this.userData.nombre = profile.firstName || '';
      this.userData.apellido = profile.lastName || '';
      this.userData.pais = profile.country || '';
      this.userData.avatarUrl = profile.avatarUrl || null;
      this.userData.passions = Array.isArray(profile.passions) ? profile.passions : [];
      this.userData.photos = Array.isArray(profile.photos) ? profile.photos : [];
    }
  }

  async updateProfile() {
    const user = (this.authService as any)['auth'].currentUser;
    if (!user) {
      const a = await this.alertCtrl.create({ header: 'No autenticado', message: 'Inicia sesión primero.', buttons: ['OK'] });
      await a.present();
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Guardando...' });
    await loading.present();
    this.loading = true;
    try {
      await this.authService.updateUserProfile(user.uid, {
        firstName: this.userData.nombre,
        lastName: this.userData.apellido,
        country: this.userData.pais,
        passions: this.userData.passions,
        avatarUrl: this.userData.avatarUrl || null,
      });
      await loading.dismiss();
      this.loading = false;
      const a = await this.alertCtrl.create({ header: 'Éxito', message: 'Perfil actualizado correctamente.', buttons: ['OK'] });
      await a.present();
    } catch (e) {
      await loading.dismiss();
      this.loading = false;
      console.error('Error updating profile', e);
      const a = await this.alertCtrl.create({ header: 'Error', message: 'No se pudo actualizar el perfil.', buttons: ['OK'] });
      await a.present();
    }
  }

  addPassion() {
    const p = (this.newPassion || '').trim();
    if (!p) return;
    if (!this.userData.passions.includes(p)) {
      this.userData.passions = [...this.userData.passions, p];
    }
    this.newPassion = '';
  }

  removePassion(passion: string) {
    this.userData.passions = this.userData.passions.filter(p => p !== passion);
  }

  async onMediaChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input || !input.files) return;
    const files = Array.from(input.files);

    // Validación básica
    const MAX_MB = 5;
    const maxBytes = MAX_MB * 1024 * 1024;
    const valid: File[] = [];
    for (const f of files) {
      if (f.type.startsWith('image/') && f.size <= maxBytes) valid.push(f);
    }

    const user = (this.authService as any)['auth'].currentUser;
    if (!user) {
      const a = await this.alertCtrl.create({ header: 'No autenticado', message: 'Inicia sesión primero.', buttons: ['OK'] });
      await a.present();
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Subiendo fotos...' });
    await loading.present();
    try {
      const urls = await this.supabase.uploadProfileImages(user.uid, valid);
      // Actualizar Firestore con el conjunto extendido de fotos
      const updatedPhotos = [...this.userData.photos, ...urls];
      await this.authService.updateUserProfile(user.uid, { photos: updatedPhotos });
      this.userData.photos = updatedPhotos;
      // Si no hay avatar, usa la primera subida
      if (!this.userData.avatarUrl && urls[0]) {
        await this.authService.updateUserProfile(user.uid, { avatarUrl: urls[0] });
        this.userData.avatarUrl = urls[0];
      }
    } catch (e) {
      console.error('Error subiendo imágenes', e);
      const a = await this.alertCtrl.create({ header: 'Error', message: 'No se pudieron subir las imágenes. Revisa las políticas del bucket y tu conexión.', buttons: ['OK'] });
      await a.present();
    } finally {
      await loading.dismiss();
      // Limpia el input
      input.value = '';
    }
  }

  async setAvatar(url: string) {
    const user = (this.authService as any)['auth'].currentUser;
    if (!user) return;
    await this.authService.updateUserProfile(user.uid, { avatarUrl: url });
    this.userData.avatarUrl = url;
  }

  async removePhoto(url: string) {
    const user = (this.authService as any)['auth'].currentUser;
    if (!user) return;
    try {
      await this.supabase.removeByPublicUrl(url);
    } catch (e) {
      console.warn('No se pudo eliminar del storage, se eliminará solo del perfil', e);
    }
    const updated = this.userData.photos.filter(u => u !== url);
    await this.authService.updateUserProfile(user.uid, { photos: updated });
    this.userData.photos = updated;
    if (this.userData.avatarUrl === url) {
      await this.authService.updateUserProfile(user.uid, { avatarUrl: null });
      this.userData.avatarUrl = null;
    }
  }

}
