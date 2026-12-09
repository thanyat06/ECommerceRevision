
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { describe, it, expect, beforeEach, vi } from 'vitest';

import { Login } from './login';
import { AuthService } from '../../../services/auth.service';

describe('Login', () => {

  let authServiceMock: any;
  let routerMock: Router;

  beforeEach(async () => {

    authServiceMock = {
      login: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock }
      ]
    }).compileComponents();

    routerMock = TestBed.inject(Router);

    vi.spyOn(routerMock, 'navigate').mockResolvedValue(true);
  });

  it('should create component', () => {
    const fixture = TestBed.createComponent(Login);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display validation error for empty fields', () => {
    const fixture = TestBed.createComponent(Login);

    fixture.componentInstance.onSubmit();

    expect(fixture.componentInstance.error()).toBe(
      'Email and password are required.'
    );

    expect(authServiceMock.login).not.toHaveBeenCalled();
  });

  it('should login Admin and navigate to Admin dashboard', () => {

    authServiceMock.login.mockReturnValue(of({
      token: 'token',
      userId: 1,
      fullName: 'Admin',
      email: 'admin@gmail.com',
      role: 'Admin',
      expiresAt: new Date().toISOString()
    }));

    const fixture = TestBed.createComponent(Login);

    fixture.componentInstance.email = 'admin@gmail.com';
    fixture.componentInstance.password = 'Password@123';

    fixture.componentInstance.onSubmit();

    expect(routerMock.navigate).toHaveBeenCalledWith([
      '/admin/dashboard'
    ]);
  });

  it('should login Customer and navigate to Customer dashboard', () => {

    authServiceMock.login.mockReturnValue(of({
      token: 'token',
      userId: 2,
      fullName: 'Customer',
      email: 'customer@gmail.com',
      role: 'Customer',
      expiresAt: new Date().toISOString()
    }));

    const fixture = TestBed.createComponent(Login);

    fixture.componentInstance.email = 'customer@gmail.com';
    fixture.componentInstance.password = 'Password@123';

    fixture.componentInstance.onSubmit();

    expect(routerMock.navigate).toHaveBeenCalledWith([
      '/customer/dashboard'
    ]);
  });

  it('should display error when login fails', () => {

    authServiceMock.login.mockReturnValue(
      throwError(() => ({
        error: { message: 'Invalid email or password.' }
      }))
    );

    const fixture = TestBed.createComponent(Login);

    fixture.componentInstance.email = 'wrong@gmail.com';
    fixture.componentInstance.password = 'wrong';

    fixture.componentInstance.onSubmit();

    expect(fixture.componentInstance.error()).toBe(
      'Invalid email or password.'
    );
  });
});
