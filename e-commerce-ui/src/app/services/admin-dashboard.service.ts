import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';

import { environment } from '../../environments/environment';
import { Dashboard } from '../models/dashboard/dashboard';

@Injectable({
  providedIn: 'root'
})
export class AdminDashboardService {
  private readonly apiUrl =
    `${environment.apiBaseUrl}/admin/dashboard`;

  dashboard = signal<Dashboard | null>(null);
  loading = signal(false);
  error = signal('');

  constructor(private http: HttpClient) {}

  loadDashboard(): void {
    this.loading.set(true);
    this.error.set('');

    this.http.get<Dashboard>(this.apiUrl)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: data => this.dashboard.set(data),
        error: () => {
          this.error.set('Unable to load dashboard data.');
        }
      });
  }
}