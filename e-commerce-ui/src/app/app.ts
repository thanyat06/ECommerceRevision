
import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  RouterLink,
  RouterOutlet
} from '@angular/router';

import { HealthService } from './services/health.service';
import { AuthService } from './services/auth.service';
import { GlobalLoadingService } from './services/global-loading.service';
import { NotificationService } from './services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterOutlet
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  private healthService = inject(HealthService);

  // Available inside app.html
  authService = inject(AuthService);

  // Global loading state
  globalLoading = inject(GlobalLoadingService);

  // Application notifications
  notifications = inject(NotificationService);

  title = 'E-Commerce Application';

  apiStatus = 'Checking API...';
  databaseStatus = 'Checking database...';

  ngOnInit(): void {

    // Check API connection
    this.healthService.checkApi().subscribe({
      next: (response) => {
        this.apiStatus = response.status;
      },
      error: () => {
        this.apiStatus = 'API connection failed';
      }
    });

    // Check Database connection
    this.healthService.checkDatabase().subscribe({
      next: (response) => {
        this.databaseStatus = response.status;
      },
      error: () => {
        this.databaseStatus = 'Database connection failed';
      }
    });

  }
}
