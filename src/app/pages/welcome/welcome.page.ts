import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.scss'],
  standalone: false,
})
export class WelcomePage implements OnInit {
  private readonly KEY = 'welcome_agreed';

  constructor(private router: Router) { }

  ngOnInit() {
  }

  agree() {
    try {
      localStorage.setItem(this.KEY, '1');
    } catch {}
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

}
