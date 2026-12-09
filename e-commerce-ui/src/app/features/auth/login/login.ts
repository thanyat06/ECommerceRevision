import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html'
})
export class Login {

  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';

  loading = signal(false);
  error = signal('');

  onSubmit(): void {

    this.error.set('');

    if (!this.email || !this.password) {
      this.error.set('Email and password are required.');
      return;
    }

    this.loading.set(true);

    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: response => {
        this.loading.set(false);

        if (response.role === 'Admin') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/customer/dashboard']);
        }
      },
      error: err => {
        this.loading.set(false);

        this.error.set(
          err.error?.message || 'Login failed.'
        );
      }
    });
  }
}