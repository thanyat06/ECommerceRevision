import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import { Cart, AddCartItem, UpdateCartItem } from '../models/cart';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiBaseUrl}/cart`;

  private cartSubject = new BehaviorSubject<Cart | null>(null);

  cart$: Observable<Cart | null> = this.cartSubject.asObservable();

  loadCart(): Observable<Cart> {
    return this.http.get<Cart>(this.apiUrl).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  addItem(item: AddCartItem): Observable<Cart> {
    return this.http.post<Cart>(`${this.apiUrl}/items`, item).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  updateItem(
    itemId: number,
    item: UpdateCartItem
  ): Observable<Cart> {
    return this.http.put<Cart>(
      `${this.apiUrl}/items/${itemId}`,
      item
    ).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  removeItem(itemId: number): Observable<Cart> {
    return this.http.delete<Cart>(
      `${this.apiUrl}/items/${itemId}`
    ).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  clearCartState(): void {
    this.cartSubject.next(null);
  }
}