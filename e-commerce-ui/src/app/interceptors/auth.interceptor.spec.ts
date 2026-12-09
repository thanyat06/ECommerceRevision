import { TestBed } from '@angular/core/testing';

import {
  HttpRequest,
  HttpHandlerFn
} from '@angular/common/http';

import { describe, it, expect, vi, beforeEach } from 'vitest';

import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../services/auth.service';

describe('AuthInterceptor', () => {

  let authServiceMock: any;

  beforeEach(() => {

    authServiceMock = {
      getToken: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authServiceMock }
      ]
    });
  });

  it('should attach JWT token to request', () => {

    authServiceMock.getToken.mockReturnValue('test-token');

    const request = new HttpRequest('GET', '/api/products');

    let capturedRequest: HttpRequest<any> | undefined;

    const next: HttpHandlerFn = req => {
      capturedRequest = req;
      return {
        subscribe: () => ({ unsubscribe: () => {} })
      } as any;
    };

    TestBed.runInInjectionContext(() =>
      authInterceptor(request, next)
    );

    expect(
      capturedRequest?.headers.get('Authorization')
    ).toBe('Bearer test-token');
  });

  it('should not attach token when user is logged out', () => {

    authServiceMock.getToken.mockReturnValue(null);

    const request = new HttpRequest('GET', '/api/products');

    let capturedRequest: HttpRequest<any> | undefined;

    const next: HttpHandlerFn = req => {
      capturedRequest = req;
      return {
        subscribe: () => ({ unsubscribe: () => {} })
      } as any;
    };

    TestBed.runInInjectionContext(() =>
      authInterceptor(request, next)
    );

    expect(
      capturedRequest?.headers.has('Authorization')
    ).toBe(false);
  });
});