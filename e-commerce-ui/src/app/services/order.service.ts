import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import { Order } from '../models/orders/order';
import { CheckoutRequest } from '../models/orders/checkout';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiBaseUrl}/orders`;

  orders = signal<Order[]>([]);
  selectedOrder = signal<Order | null>(null);

  loading = signal(false);
  error = signal<string | null>(null);

  checkout(dto: CheckoutRequest): Observable<Order> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.post<Order>(
      `${this.apiUrl}/checkout`,
      dto
    ).pipe(
      tap({
        next: order => {
          this.selectedOrder.set(order);
          this.loading.set(false);
        },
        error: error => {
          this.error.set(
            error.error?.message || 'Checkout failed.'
          );
          this.loading.set(false);
        }
      })
    );
  }

  loadOrders(): Observable<Order[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<Order[]>(this.apiUrl).pipe(
      tap({
        next: result => {
          this.orders.set(result);
          this.loading.set(false);
        },
        error: error => {
          this.error.set(
            error.error?.message || 'Unable to load orders.'
          );
          this.loading.set(false);
        }
      })
    );
  }

  loadOrder(orderId: number): Observable<Order> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<Order>(
      `${this.apiUrl}/${orderId}`
    ).pipe(
      tap({
        next: order => {
          this.selectedOrder.set(order);
          this.loading.set(false);
        },
        error: error => {
          this.error.set(
            error.error?.message || 'Unable to load order.'
          );
          this.loading.set(false);
        }
      })
    );
  }

  cancelOrder(orderId: number): Observable<void> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.put<void>(
      `${this.apiUrl}/${orderId}/cancel`,
      {}
    ).pipe(
      tap({
        next: () => this.loading.set(false),
        error: error => {
          this.error.set(
            error.error?.message || 'Unable to cancel order.'
          );
          this.loading.set(false);
        }
      })
    );
  }
}