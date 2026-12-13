import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';

import { NotificationService } from '../services/notification.service';
import { GlobalLoadingService } from '../services/global-loading.service';

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const notifications = inject(NotificationService);
  const loading = inject(GlobalLoadingService);

  loading.start();

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Something went wrong. Please try again.';

      if (error.status === 0) {
        message = 'Unable to connect to the server.';
      } else if (error.status === 400) {
        message = error.error?.message ?? 'Invalid request.';
      } else if (error.status === 401) {
        message = 'Your session has expired. Please log in again.';
      } else if (error.status === 403) {
        message = 'You do not have permission to perform this action.';
      } else if (error.status === 404) {
        message = error.error?.message ?? 'Requested resource was not found.';
      } else if (error.status === 409) {
        message = error.error?.message ?? 'The requested operation conflicts with current data.';
      } else if (error.status >= 500) {
        message = 'Server error. Please try again later.';
      }

      notifications.show(message, 'danger');

      return throwError(() => error);
    }),
    finalize(() => loading.stop())
  );
};