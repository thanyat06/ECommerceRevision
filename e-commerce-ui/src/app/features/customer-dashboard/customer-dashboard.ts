import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  template: `
    <div class="container mt-5">
      <div class="card shadow-sm p-4">
        <h2 class="text-success">Customer Dashboard</h2>

        <p>Welcome, {{ authService.currentUser()?.fullName }}</p>

        <p class="text-secondary">
          You have customer access.
        </p>

        <button class="btn btn-danger w-auto"
                (click)="logout()">
          Logout
        </button>
      </div>
    </div>
  `
})
export class CustomerDashboard {

  authService = inject(AuthService);

  private router = inject(Router);

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}