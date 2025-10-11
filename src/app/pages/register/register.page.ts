import { Component, OnInit } from '@angular/core';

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

  constructor() { }

  isInfoValid() {
    return this.firstName && this.lastName && this.email && this.password && this.country;
  }

  // Función para continuar al siguiente paso
  onContinue() {
    if (this.step === 1) {
      // Si estamos en el paso 1, vamos al paso 2
      this.step = 2;
    } else if (this.step === 2) {
      // Si estamos en el paso 2, mostramos los datos finales
      console.log('Registration Complete:');
      console.log('First Name:', this.firstName);
      console.log('Last Name:', this.lastName);
      console.log('Email:', this.email);
      console.log('Password:', this.password);
      console.log('Country:', this.country);
      console.log('Gender:', this.gender);
      console.log('Show Gender:', this.showGenderOnProfile);

      // Aquí podrías enviar los datos al backend, por ejemplo
    }
  }

  ngOnInit() {
  }

}
