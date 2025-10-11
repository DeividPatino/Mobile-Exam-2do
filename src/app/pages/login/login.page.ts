import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  email: string = '';
  password: string = '';
  loading: boolean = false;

  constructor(private router: Router, private authService: AuthService) {}
  
  onSubmit() {
    this.loading = true;
    this.authService.login(this.email, this.password).subscribe({
      next: (user) => {
        console.log('Logged in as', user?.email);
        this.loading = false;
  try { (document.activeElement as HTMLElement | null)?.blur(); } catch (e) { }
        this.router.navigate(['/homescreen']);
      },
      error: (err) => {
        console.error('Login error', err);
        this.loading = false;
      }
    });
  }

  goToSignUp() {
    this.router.navigate(['/register']);
  }
  ngOnInit() {
  }

}
