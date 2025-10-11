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
        // remove focus from any active element before navigation to avoid
        // aria-hidden warnings where a hidden page still contains the focused element
  try { (document.activeElement as HTMLElement | null)?.blur(); } catch (e) { /* ignore */ }
        this.router.navigate(['/homescreen']);
      },
      error: (err) => {
        console.error('Login error', err);
        this.loading = false;
        // TODO: show user-friendly error with an alert/toast
      }
    });
  }

  goToSignUp() {
    this.router.navigate(['/register']);
  }
  ngOnInit() {
  }

}
