import { TestBed } from '@angular/core/testing';
import {
  provideHttpClient,
  withInterceptors,
  HttpClient
} from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { apiErrorInterceptor } from './api-error.interceptor';
import { NotificationService } from '../services/notification.service';
import { GlobalLoadingService } from '../services/global-loading.service';

describe('apiErrorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let notifications: NotificationService;
  let loading: GlobalLoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([apiErrorInterceptor])
        ),
        provideHttpClientTesting()
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    notifications = TestBed.inject(NotificationService);
    loading = TestBed.inject(GlobalLoadingService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should show an error notification for server errors', () => {
    http.get('/api/test').subscribe({
      error: () => {}
    });

    const request = httpMock.expectOne('/api/test');

    expect(loading.isLoading()).toBe(true);

    request.flush(
      { message: 'Server error' },
      {
        status: 500,
        statusText: 'Server Error'
      }
    );

    expect(notifications.message()).toBe(
      'Server error. Please try again later.'
    );

    expect(notifications.type()).toBe('danger');
    expect(loading.isLoading()).toBe(false);
  });

  it('should show connection error for status zero', () => {
    http.get('/api/test').subscribe({
      error: () => {}
    });

    const request = httpMock.expectOne('/api/test');

    request.error(new ProgressEvent('error'));

    expect(notifications.message()).toBe(
      'Unable to connect to the server.'
    );

    expect(loading.isLoading()).toBe(false);
  });

  it('should handle multiple concurrent requests', () => {
    http.get('/api/first').subscribe();
    http.get('/api/second').subscribe();

    const first = httpMock.expectOne('/api/first');
    const second = httpMock.expectOne('/api/second');

    expect(loading.isLoading()).toBe(true);

    first.flush({ result: true });

    // The second request is still active.
    expect(loading.isLoading()).toBe(true);

    second.flush({ result: true });

    expect(loading.isLoading()).toBe(false);
  });
});