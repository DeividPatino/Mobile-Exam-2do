import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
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

  // Fecha de nacimiento
  birthdate: string | null = null;

  // Pasiones seleccionadas
  selectedPassions: string[] = [];

  // Archivos cargados
  files: File[] = [];

  // Variable para validación de edad
  isAgeValid: boolean = false;
  // Variable para validar formato YYYY-MM-DD
  isBirthdateFormatValid: boolean = true;

  loading: boolean = false;

  constructor(
    private authService: AuthService, 
    private router: Router, 
    private alertCtrl: AlertController
  ) { }

  isInfoValid() {
    // Validar que los campos obligatorios estén completos
    return !!(this.firstName && this.lastName && this.email && this.password && this.country);
  }

  // Función para continuar al siguiente paso
  onContinue() {
    // Si estamos en el paso 1, validamos la información antes de avanzar
    if (this.step === 1) {
      if (!this.isInfoValid()) {
        return;
      }
      this.step = 2;
      return;
    }

    // Paso 2,3,4: manejo especial para el paso 3 (fecha/edad)
    if (this.step >= 2 && this.step < 5) {
      if (this.step === 3) {
        // validar formato y edad al hacer click
        this.validateAge();
        if (!this.isBirthdateFormatValid) {
          this.alertCtrl.create({ header: 'Formato inválido', message: 'La fecha debe tener el formato YYYY-MM-DD.', buttons: ['OK'] }).then(a => a.present());
          return;
        }
        if (!this.isAgeValid) {
          this.alertCtrl.create({ header: 'Edad insuficiente', message: 'Debes tener al menos 18 años para continuar.', buttons: ['OK'] }).then(a => a.present());
          return;
        }
        // si todo OK, avanzar
        this.step++;
        return;
      }
      // para pasos 2 y 4 simplemente avanzamos
      this.step++;
      return;
    }

    // Paso 5: Finalizar registro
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

      // Crear objeto de perfil para enviar al backend
      const profile = {
        firstName: this.firstName,
        lastName: this.lastName,
        country: this.country,
        gender: this.gender,
        showGenderOnProfile: this.showGenderOnProfile,
        birthdate: this.birthdate,
        passions: this.selectedPassions
      };

      // Validaciones adicionales del lado del cliente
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

      // Registrar usuario en Firebase
      this.loading = true;
      this.authService.register(this.email, this.password, profile).subscribe({
        next: async (user) => {
          console.log('Usuario registrado:', user?.email);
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

  // Validar la edad (al terminar de escribir la fecha de nacimiento)
  validateAge() {
    // Si no hay fecha, no permitir continuar
    if (!this.birthdate) {
      this.isAgeValid = false;
      this.isBirthdateFormatValid = true;
      return;
    }

    // Validar formato YYYY-MM-DD
    const re = /^\d{4}-\d{2}-\d{2}$/;
    if (!re.test(this.birthdate)) {
      this.isBirthdateFormatValid = false;
      this.isAgeValid = false;
      return;
    }

    // Formato correcto, comprobar que la fecha es válida
    this.isBirthdateFormatValid = true;
    const parts = this.birthdate.split('-').map(p => parseInt(p, 10));
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];

    // Comprobar rangos básicos
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      this.isAgeValid = false;
      return;
    }

    const birthDate = new Date(year, month - 1, day);
    // Fecha inválida (por ejemplo 2023-02-30)
    if (isNaN(birthDate.getTime()) || birthDate.getFullYear() !== year || birthDate.getMonth() !== month - 1 || birthDate.getDate() !== day) {
      this.isAgeValid = false;
      return;
    }

    const age = this.calculateAge(birthDate);
    // Si la edad es menor de 18, bloquear el avance
    this.isAgeValid = age >= 18;
  }

  // Función para calcular la edad en base a la fecha de nacimiento
  calculateAge(birthDate: Date): number {
    const currentDate = new Date();
    let age = currentDate.getFullYear() - birthDate.getFullYear();
    const m = currentDate.getMonth() - birthDate.getMonth();

    // Si el cumpleaños no ha pasado aún este año, resta 1 a la edad
    if (m < 0 || (m === 0 && currentDate.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  // Manejar el evento de cambio de archivo
  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input || !input.files) {
      this.files = [];
      return;
    }
    this.files = Array.from(input.files);
    // opcional: procesar los archivos (ej., previsualizar o subir)
  }

  ngOnInit() {
    // Se ejecuta al inicializar el componente
  }
}