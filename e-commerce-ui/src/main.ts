
import { bootstrapApplication } from '@angular/platform-browser';
import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import { provideRouter } from '@angular/router';

import { App } from './app/app';
import { routes } from './app/app.routes';

import { authInterceptor } from './app/interceptors/auth.interceptor';
import { apiErrorInterceptor } from './app/interceptors/api-error.interceptor';

bootstrapApplication(App, {
  providers: [
    provideRouter(routes),

    provideHttpClient(
      withInterceptors([
        authInterceptor,
        apiErrorInterceptor
      ])
    )
  ]
}).catch(err => console.error(err));
