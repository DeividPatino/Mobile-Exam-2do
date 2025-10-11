import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class WelcomeGuard implements CanActivate {
  private readonly KEY = 'welcome_agreed';

  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    const agreed = typeof window !== 'undefined' && localStorage.getItem(this.KEY) === '1';

    // If user already agreed, prevent accessing welcome and send to login
    if (agreed) {
      return this.router.createUrlTree(['/login']);
    }

    // Otherwise allow entering welcome
    return true;
  }
}
