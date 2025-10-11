import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SupabaseService } from '../../services/supabase.service';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false,
})
export class RegisterPage implements OnInit {
  step: number = 1; // Comenzamos en el primer paso
  firstName: string = '';
  lastName: string = '';
  email: string = '';
  password: string = '';
  country: string = '';
  gender: string = '';
  showGenderOnProfile: boolean = false;
  birthdate: string | null = null;
  selectedPassions: string[] = [];
  files: File[] = [];
  isAgeValid: boolean = false;
  isBirthdateFormatValid: boolean = true;

  loading: boolean = false;

  constructor(
    private authService: AuthService, 
    private router: Router, 
    private alertCtrl: AlertController,
    private supabase: SupabaseService
  ) { }

  isInfoValid() {
    return !!(this.firstName && this.lastName && this.email && this.password && this.country);
  }

  onContinue() {
    if (this.step === 1) {
      if (!this.isInfoValid()) {
        return;
      }
      this.step = 2;
      return;
    }

    if (this.step >= 2 && this.step < 5) {
      if (this.step === 3) {
        this.validateAge();
        if (!this.isBirthdateFormatValid) {
          this.alertCtrl.create({ header: 'Formato inválido', message: 'La fecha debe tener el formato YYYY-MM-DD.', buttons: ['OK'] }).then(a => a.present());
          return;
        }
        if (!this.isAgeValid) {
          this.alertCtrl.create({ header: 'Edad insuficiente', message: 'Debes tener al menos 18 años para continuar.', buttons: ['OK'] }).then(a => a.present());
          return;
        }
        this.step++;
        return;
      }
      this.step++;
      return;
    }

    if (this.step === 5) {
      console.log('Registration Complete:');
      console.log('First Name:', this.firstName);
      console.log('Last Name:', this.lastName);
      console.log('Email:', this.email);
      console.log('Password:', this.password);
      console.log('Country:', this.country);
      console.log('Gender:', this.gender);
      console.log('Show Gender:', this.showGenderOnProfile);
      console.log('Birthdate:', this.birthdate);
      console.log('Selected Passions:', this.selectedPassions);
      console.log('Uploaded Files:', this.files);

      const profile = {
        firstName: this.firstName,
        lastName: this.lastName,
        country: this.country,
        gender: this.gender,
        showGenderOnProfile: this.showGenderOnProfile,
        birthdate: this.birthdate,
        passions: this.selectedPassions
      };

      if (!this.email || !this.password) {
        this.alertCtrl.create({
          header: 'Error',
          message: 'Email y contraseña son obligatorios.',
          buttons: ['OK']
        }).then(a => a.present());
        return;
      }

      if (this.password.length < 6) {
        this.alertCtrl.create({
          header: 'Error',
          message: 'La contraseña debe tener al menos 6 caracteres.',
          buttons: ['OK']
        }).then(a => a.present());
        return;
      }

      this.loading = true;
      this.authService.register(this.email, this.password, profile).subscribe({
        next: async (user) => {
          console.log('Usuario registrado:', user?.email);

          // Si hay archivos seleccionados, súbelos a Supabase y guarda las URLs en Firestore
          try {
            if (user && this.files && this.files.length > 0) {
              const urls = await this.supabase.uploadProfileImages(user.uid, this.files);
              await this.authService.updateUserProfile(user.uid, {
                photos: urls,
                avatarUrl: urls[0] || null,
              });
            }
          } catch (uploadErr) {
            console.error('Error subiendo imágenes a Supabase', uploadErr);
            await this.alertCtrl.create({
              header: 'Aviso',
              message: 'Tu cuenta se creó, pero hubo un problema subiendo tus fotos. Puedes agregarlas más tarde desde tu perfil.',
              buttons: ['OK']
            }).then(a => a.present());
          }

          this.loading = false;
          await this.alertCtrl.create({
            header: 'Registro completo',
            message: 'Usuario creado correctamente. Por favor inicia sesión.',
            buttons: ['OK']
          }).then(a => a.present());
          this.router.navigate(['/login']);
        },
        error: async (err) => {
          console.error('Error en el registro', err);
          this.loading = false;
          const msg = err?.message || 'Error al registrar usuario';
          await this.alertCtrl.create({
            header: 'Error',
            message: msg,
            buttons: ['OK']
          }).then(a => a.present());
        }
      });
    }
  }
  
  validateAge() {
    if (!this.birthdate) {
      this.isAgeValid = false;
      this.isBirthdateFormatValid = true;
      return;
    }

    const re = /^\d{4}-\d{2}-\d{2}$/;
    if (!re.test(this.birthdate)) {
      this.isBirthdateFormatValid = false;
      this.isAgeValid = false;
      return;
    }

    this.isBirthdateFormatValid = true;
    const parts = this.birthdate.split('-').map(p => parseInt(p, 10));
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];

    if (month < 1 || month > 12 || day < 1 || day > 31) {
      this.isAgeValid = false;
      return;
    }

    const birthDate = new Date(year, month - 1, day);
    if (isNaN(birthDate.getTime()) || birthDate.getFullYear() !== year || birthDate.getMonth() !== month - 1 || birthDate.getDate() !== day) {
      this.isAgeValid = false;
      return;
    }

    const age = this.calculateAge(birthDate);
    this.isAgeValid = age >= 18;
  }

  calculateAge(birthDate: Date): number {
    const currentDate = new Date();
    let age = currentDate.getFullYear() - birthDate.getFullYear();
    const m = currentDate.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && currentDate.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input || !input.files) {
      this.files = [];
      return;
    }
    const MAX_MB = 5;
    const maxBytes = MAX_MB * 1024 * 1024;
    const selected = Array.from(input.files);
    const invalid: string[] = [];
    const valid: File[] = [];
    for (const f of selected) {
      const isImage = f.type.startsWith('image/');
      const isSmall = f.size <= maxBytes;
      if (isImage && isSmall) {
        valid.push(f);
      } else {
        invalid.push(`${f.name} (${!isImage ? 'no es imagen' : ''}${!isImage && !isSmall ? ', ' : ''}${!isSmall ? 'excede 5MB' : ''})`);
      }
    }
    this.files = valid;
    if (invalid.length > 0) {
      this.alertCtrl.create({
        header: 'Archivos inválidos',
        message: `Se omitieron: ${invalid.join(', ')}`,
        buttons: ['OK']
      }).then(a => a.present());
    }
  }

  ngOnInit() {
  }
}