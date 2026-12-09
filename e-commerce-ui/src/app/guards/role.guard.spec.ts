import { TestBed } from '@angular/core/testing';

import {
  ActivatedRouteSnapshot,
  Router
} from '@angular/router';

import { describe, it, expect, beforeEach, vi } from 'vitest';

import { roleGuard } from './role.guard';
import { AuthService } from '../services/auth.service';

describe('RoleGuard', () => {

  let authServiceMock: any;
  let router: Router;

  beforeEach(() => {

    authServiceMock = {
      isAuthenticated: vi.fn(),
      userRole: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authServiceMock }
      ]
    });

    router = TestBed.inject(Router);
  });

  const executeGuard = (role: string) => {

    const route = {
      data: { role }
    } as unknown as ActivatedRouteSnapshot;

    return TestBed.runInInjectionContext(() =>
      roleGuard(route, {} as any)
    );
  };

  it('should allow Admin to access Admin route', () => {

    authServiceMock.isAuthenticated.mockReturnValue(true);
    authServiceMock.userRole.mockReturnValue('Admin');

    expect(executeGuard('Admin')).toBe(true);
  });

  it('should deny Customer access to Admin route', () => {

    authServiceMock.isAuthenticated.mockReturnValue(true);
    authServiceMock.userRole.mockReturnValue('Customer');

    expect(executeGuard('Admin')).toEqual(
      router.createUrlTree(['/unauthorized'])
    );
  });

  it('should redirect unauthenticated user', () => {

    authServiceMock.isAuthenticated.mockReturnValue(false);

    expect(executeGuard('Admin')).toEqual(
      router.createUrlTree(['/login'])
    );
  });
});