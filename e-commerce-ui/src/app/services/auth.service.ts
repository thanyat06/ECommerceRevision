import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';

import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  AuthUser
} from '../models/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiBaseUrl}/auth`;

  private readonly storageKey = 'ecommerce_auth';

  private currentUserSignal = signal<AuthUser | null>(
    this.getStoredUser()
  );

  currentUser = this.currentUserSignal.asReadonly();

  isAuthenticated = computed(
    () => this.currentUserSignal() !== null
  );

  userRole = computed(
    () => this.currentUserSignal()?.role ?? null
  );

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`,
      data
    ).pipe(
      tap(response => this.saveAuthentication(response))
    );
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      data
    ).pipe(
      tap(response => this.saveAuthentication(response))
    );
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.currentUserSignal.set(null);
  }

  getToken(): string | null {
    const stored = localStorage.getItem(this.storageKey);

    if (!stored) {
      return null;
    }

    const auth = JSON.parse(stored) as AuthResponse;

    if (new Date(auth.expiresAt).getTime() <= Date.now()) {
      this.logout();
      return null;
    }

    return auth.token;
  }

  private saveAuthentication(response: AuthResponse): void {
    const authUser: AuthUser = {
      userId: response.userId,
      fullName: response.fullName,
      email: response.email,
      role: response.role
    };

    localStorage.setItem(
      this.storageKey,
      JSON.stringify(response)
    );

    this.currentUserSignal.set(authUser);
  }

  private getStoredUser(): AuthUser | null {
    try {
      const stored = localStorage.getItem(this.storageKey);

      if (!stored) {
        return null;
      }

      const auth = JSON.parse(stored) as AuthResponse;

      if (new Date(auth.expiresAt).getTime() <= Date.now()) {
        localStorage.removeItem(this.storageKey);
        return null;
      }

      return {
        userId: auth.userId,
        fullName: auth.fullName,
        email: auth.email,
        role: auth.role
      };
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }
}