
import { inject } from '@angular/core';
import {
  CanActivateFn,
  Router
} from '@angular/router';

import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  const requiredRoles: string[] = [];

  const singleRole = route.data['role'];
  const multipleRoles = route.data['roles'];

  if (typeof singleRole === 'string') {
    requiredRoles.push(singleRole);
  }

  if (Array.isArray(multipleRoles)) {
    requiredRoles.push(...multipleRoles);
  }

  if (requiredRoles.length === 0) {
    return true;
  }

  const currentRole = authService.userRole();

  if (currentRole && requiredRoles.includes(currentRole)) {
    return true;
  }

  return router.createUrlTree(['/unauthorized']);
};
