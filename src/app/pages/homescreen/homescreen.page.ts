import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { AlertController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-homescreen',
  templateUrl: './homescreen.page.html',
  styleUrls: ['./homescreen.page.scss'],
  standalone: false,
})
export class HomescreenPage implements OnInit {
  firstName: string = '';
  lastName: string = '';
  country: string = '';
  loading: boolean = false;

  constructor(
    private authService: AuthService,
    private alertCtrl: AlertController,
    private router: Router
  ) { }

  async ngOnInit() {
    // load current user profile
    const profile = await this.authService.getCurrentUserProfile();
    if (profile) {
      this.firstName = profile.firstName || '';
      this.lastName = profile.lastName || '';
      this.country = profile.country || '';
    }
  }

  async saveProfile() {
    const user = this.authService['auth'].currentUser;
    if (!user) {
      const a = await this.alertCtrl.create({ header: 'No autenticado', message: 'Inicia sesión primero.', buttons: ['OK'] });
      await a.present();
      return;
    }

    this.loading = true;
    try {
      await this.authService.updateUserProfile(user.uid, { firstName: this.firstName, lastName: this.lastName, country: this.country });
      await this.alertCtrl.create({ header: 'Guardado', message: 'Perfil actualizado correctamente.', buttons: ['OK'] }).then(a => a.present());
    } catch (e) {
      console.error('Error saving profile', e);
      await this.alertCtrl.create({ header: 'Error', message: 'No se pudo actualizar el perfil.', buttons: ['OK'] }).then(a => a.present());
    } finally {
      this.loading = false;
    }
  }

  // Navega a la página de perfil desde el botón inferior
  goToProfile() {
    this.router.navigate(['/profile']);
  }

}
