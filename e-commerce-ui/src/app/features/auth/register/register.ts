import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html'
})
export class Register {

  private authService = inject(AuthService);
  private router = inject(Router);

  fullName = '';
  email = '';
  password = '';

  loading = signal(false);
  error = signal('');

  onSubmit(): void {

    this.error.set('');

    if (!this.fullName || !this.email || !this.password) {
      this.error.set('All fields are required.');
      return;
    }

    if (this.password.length < 8) {
      this.error.set('Password must contain at least 8 characters.');
      return;
    }

    this.loading.set(true);

    this.authService.register({
      fullName: this.fullName,
      email: this.email,
      password: this.password
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/customer/dashboard']);
      },
      error: err => {
        this.loading.set(false);

        this.error.set(
          err.error?.message || 'Registration failed.'
        );
      }
    });
  }
}