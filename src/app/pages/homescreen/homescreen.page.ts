import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { AlertController } from '@ionic/angular';
import { Router } from '@angular/router';
import { MatchView } from '../../plugins/match-view';
import { Capacitor } from '@capacitor/core';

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


  profiles: Array<{ name: string; photoUrl: string; birthdate: string }> = [];
  currentProfileIndex = 0;


  get currentProfile() {
    const p = this.profiles[this.currentProfileIndex];
    if (!p) return { name: '', photoUrl: '', birthdate: '', age: '' };
    return {
      ...p,
      age: this.calculateAge(p.birthdate),
    };
  }

  prevProfile() {
    if (this.currentProfileIndex > 0) {
      this.currentProfileIndex--;
    }
  }
  nextProfile() {
    if (this.currentProfileIndex < this.profiles.length - 1) {
      this.currentProfileIndex++;
    }
  }

  calculateAge(birthdate: string): number {
    const birth = new Date(birthdate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private alertCtrl: AlertController,
    private router: Router
  ) {}

  async ngOnInit() {
    // load current user profile
    const profile = await this.authService.getCurrentUserProfile();
    if (profile) {
      this.firstName = profile.firstName || '';
      this.lastName = profile.lastName || '';
      this.country = profile.country || '';
    }
    // cargar usuarios de Firestore
    try {
      const users = await this.userService.getAllUsers();
      this.profiles = users
        .map(u => ({
          name: (u.firstName ? u.firstName : 'Usuario') + (u.lastName ? ' ' + u.lastName : ''),
          photoUrl: u.photoUrl || '',
          birthdate: u.birthdate || '2000-01-01',
        }));
      this.currentProfileIndex = 0;
    } catch (e) {
      console.error('Error cargando usuarios de Firestore', e);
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

  // Abre la vista nativa de Matching (Java) mediante el plugin Capacitor
  async openMatch() {
    try {
      const platform = Capacitor.getPlatform();
      const available = Capacitor.isPluginAvailable('MatchView');
      console.info('[openMatch] platform=', platform, 'pluginAvailable=', available);
      if (platform === 'android' || platform === 'ios') {
        if (available && (MatchView as any)?.open) {
          await MatchView.open();
          return;
        }
        const a = await this.alertCtrl.create({ header: 'Plugin no disponible', message: 'El plugin nativo MatchView no está disponible. Ejecuta npx cap sync android y reinstala la app desde Android Studio.', buttons: ['OK'] });
        await a.present();
      } else {
        const a = await this.alertCtrl.create({ header: 'No disponible en web', message: 'La vista nativa de Matching solo está disponible en Android/iOS. Plataforma: ' + platform, buttons: ['OK'] });
        await a.present();
      }
    } catch (e) {
      console.error('No se pudo abrir la vista de matching', e);
      const msg = (e as any)?.message ?? String(e);
      const a = await this.alertCtrl.create({ header: 'Error', message: 'No se pudo abrir la vista de matching. ' + msg, buttons: ['OK'] });
      await a.present();
    }
  }

  // Abre la vista nativa de Chat (Java) mediante el plugin Capacitor
  async openChat() {
    try {
      const platform = Capacitor.getPlatform();
      const available = Capacitor.isPluginAvailable('MatchView');
      console.info('[openChat] platform=', platform, 'pluginAvailable=', available);
      if (platform === 'android' || platform === 'ios') {
        if (available && (MatchView as any)?.openChat) {
          // Si quisieras abrir un chat específico, pasa peerId/name/avatar.
          await MatchView.openChat({ peerId: '', peerName: '', peerAvatarUrl: '' });
          return;
        }
        const a = await this.alertCtrl.create({ header: 'Plugin no disponible', message: 'El plugin nativo de Chat no está disponible. Ejecuta npx cap sync android y reinstala la app desde Android Studio.', buttons: ['OK'] });
        await a.present();
      } else {
        const a = await this.alertCtrl.create({ header: 'No disponible en web', message: 'La vista nativa de Chat solo está disponible en Android/iOS. Plataforma: ' + platform, buttons: ['OK'] });
        await a.present();
      }
    } catch (e) {
      console.error('No se pudo abrir la vista de chat', e);
      const msg = (e as any)?.message ?? String(e);
      const a = await this.alertCtrl.create({ header: 'Error', message: 'No se pudo abrir la vista de chat. ' + msg, buttons: ['OK'] });
      await a.present();
    }
  }

}
