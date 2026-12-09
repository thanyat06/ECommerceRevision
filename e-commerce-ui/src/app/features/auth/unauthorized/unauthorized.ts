import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container text-center mt-5">
      <h1 class="text-danger">403 - Access Denied</h1>

      <p>You don't have permission to access this page.</p>

      <a routerLink="/login" class="btn btn-primary">
        Back to Login
      </a>
    </div>
  `
})
export class Unauthorized {}