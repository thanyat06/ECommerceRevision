import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  message = signal('');
  type = signal<'success' | 'danger' | 'warning' | 'info'>('info');

  show(
    message: string,
    type: 'success' | 'danger' | 'warning' | 'info' = 'info'
  ): void {
    this.message.set(message);
    this.type.set(type);
  }

  clear(): void {
    this.message.set('');
  }
}