import { TestBed } from '@angular/core/testing';

import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot
} from '@angular/router';

import { describe, it, expect, beforeEach, vi } from 'vitest';

import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('AuthGuard', () => {

  let authServiceMock: any;
  let router: Router;

  beforeEach(() => {

    authServiceMock = {
      isAuthenticated: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authServiceMock }
      ]
    });

    router = TestBed.inject(Router);
  });

  const executeGuard = () =>
    TestBed.runInInjectionContext(() =>
      authGuard(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot
      )
    );

  it('should allow authenticated user', () => {

    authServiceMock.isAuthenticated.mockReturnValue(true);

    expect(executeGuard()).toBe(true);
  });

  it('should redirect unauthenticated user', () => {

    authServiceMock.isAuthenticated.mockReturnValue(false);

    expect(executeGuard()).toEqual(
      router.createUrlTree(['/login'])
    );
  });
});