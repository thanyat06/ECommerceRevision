import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HealthService {

  private http = inject(HttpClient);

  checkApi(): Observable<any> {
    return this.http.get(`${environment.apiBaseUrl}/health`);
  }

  checkDatabase(): Observable<any> {
    return this.http.get(`${environment.apiBaseUrl}/health/database`);
  }
}