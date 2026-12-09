import { TestBed } from '@angular/core/testing';

import {
  provideHttpClient
} from '@angular/common/http';

import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { AuthService } from './auth.service';

import { environment } from '../../environments/environment';

describe('AuthService', () => {

  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AuthService);

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should register user', () => {

    service.register({
      fullName: 'Test User',
      email: 'test@gmail.com',
      password: 'Password@123'
    }).subscribe(result => {
      expect(result.role).toBe('Customer');
    });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/auth/register`
    );

    expect(request.request.method).toBe('POST');

    request.flush({
      token: 'test-token',
      userId: 1,
      fullName: 'Test User',
      email: 'test@gmail.com',
      role: 'Customer',
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    });

    expect(service.isAuthenticated()).toBe(true);
  });

  it('should login user', () => {

    service.login({
      email: 'test@gmail.com',
      password: 'Password@123'
    }).subscribe(result => {
      expect(result.token).toBe('test-token');
    });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/auth/login`
    );

    expect(request.request.method).toBe('POST');

    request.flush({
      token: 'test-token',
      userId: 1,
      fullName: 'Test User',
      email: 'test@gmail.com',
      role: 'Customer',
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    });

    expect(service.userRole()).toBe('Customer');
  });

  it('should logout user', () => {
    localStorage.setItem('ecommerce_auth', JSON.stringify({
      token: 'test-token',
      userId: 1,
      fullName: 'Test User',
      email: 'test@gmail.com',
      role: 'Customer',
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    }));

    service.logout();

    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('ecommerce_auth')).toBeNull();
  });

  it('should return null when user is not authenticated', () => {
    expect(service.getToken()).toBeNull();
  });
});