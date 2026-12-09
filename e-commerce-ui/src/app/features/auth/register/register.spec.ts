
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { describe, it, expect, beforeEach, vi } from 'vitest';

import { Register } from './register';
import { AuthService } from '../../../services/auth.service';

describe('Register', () => {

  let authServiceMock: any;
  let routerMock: Router;

  beforeEach(async () => {

    authServiceMock = {
      register: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock }
      ]
    }).compileComponents();

    routerMock = TestBed.inject(Router);

    vi.spyOn(routerMock, 'navigate').mockResolvedValue(true);
  });

  it('should create component', () => {
    const fixture = TestBed.createComponent(Register);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should reject empty fields', () => {
    const fixture = TestBed.createComponent(Register);

    fixture.componentInstance.onSubmit();

    expect(fixture.componentInstance.error()).toBe(
      'All fields are required.'
    );
  });

  it('should reject password shorter than eight characters', () => {
    const fixture = TestBed.createComponent(Register);

    fixture.componentInstance.fullName = 'Test User';
    fixture.componentInstance.email = 'test@gmail.com';
    fixture.componentInstance.password = '123';

    fixture.componentInstance.onSubmit();

    expect(fixture.componentInstance.error()).toBe(
      'Password must contain at least 8 characters.'
    );

    expect(authServiceMock.register).not.toHaveBeenCalled();
  });

  it('should register user and navigate to Customer dashboard', () => {

    authServiceMock.register.mockReturnValue(of({
      token: 'token',
      userId: 1,
      fullName: 'Test User',
      email: 'test@gmail.com',
      role: 'Customer',
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    }));

    const fixture = TestBed.createComponent(Register);

    fixture.componentInstance.fullName = 'Test User';
    fixture.componentInstance.email = 'test@gmail.com';
    fixture.componentInstance.password = 'Password@123';

    fixture.componentInstance.onSubmit();

    expect(routerMock.navigate).toHaveBeenCalledWith([
      '/customer/dashboard'
    ]);
  });

  it('should display registration error', () => {

    authServiceMock.register.mockReturnValue(
      throwError(() => ({
        error: { message: 'Email already registered.' }
      }))
    );

    const fixture = TestBed.createComponent(Register);

    fixture.componentInstance.fullName = 'Test User';
    fixture.componentInstance.email = 'test@gmail.com';
    fixture.componentInstance.password = 'Password@123';

    fixture.componentInstance.onSubmit();

    expect(fixture.componentInstance.error()).toBe(
      'Email already registered.'
    );
  });
});
