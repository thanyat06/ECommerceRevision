import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-title',
  standalone: true,
  template: `
    <h2 class="page-title">{{ title() }}</h2>
    <p>{{ subtitle() }}</p>
  `,
  styles: [`
    .page-title {
      color: #2563eb;
      margin-bottom: 8px;
    }
  `]
})
export class PageTitle {
  title = input.required<string>();
  subtitle = input<string>('');
}