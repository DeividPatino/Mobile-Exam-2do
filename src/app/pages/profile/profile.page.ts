import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { AlertController, LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false,
})
export class ProfilePage implements OnInit {
  userData: { nombre: string; apellido: string; pais: string } = {
    nombre: '',
    apellido: '',
    pais: ''
  };
  loading = false;

  constructor(
    private authService: AuthService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController
  ) { }

  async ngOnInit() {
    // Cargar perfil actual
    const profile = await this.authService.getCurrentUserProfile();
    if (profile) {
      this.userData.nombre = profile.firstName || '';
      this.userData.apellido = profile.lastName || '';
      this.userData.pais = profile.country || '';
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

}
