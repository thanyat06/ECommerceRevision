import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize } from 'rxjs';

import { environment } from '../../environments/environment';
import { Inventory, StockAdjustment } from '../models/inventory/inventory';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private readonly apiUrl = `${environment.apiBaseUrl}/inventory`;

  inventory = signal<Inventory[]>([]);
  loading = signal(false);
  adjusting = signal(false);
  error = signal('');

  constructor(private http: HttpClient) {}

  loadInventory(): void {
    this.loading.set(true);
    this.error.set('');

    this.http.get<Inventory[]>(this.apiUrl)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: data => this.inventory.set(data),
        error: () => {
          this.error.set('Unable to load inventory.');
        }
      });
  }

  adjustStock(
    productId: number,
    adjustment: StockAdjustment
  ): Observable<{ message: string }> {
    this.adjusting.set(true);
    this.error.set('');

    return this.http.put<{ message: string }>(
      `${this.apiUrl}/${productId}/adjust`,
      adjustment
    ).pipe(
      finalize(() => this.adjusting.set(false))
    );
  }
}