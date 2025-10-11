import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  email: string = '';
  password: string = '';

  constructor( private router: Router ) {}
  
  onSubmit() {
    console.log('Email:', this.email);
    console.log('Password:', this.password);
  }

  goToSignUp() {
    this.router.navigate(['/register']);
  }
  ngOnInit() {
  }

}
