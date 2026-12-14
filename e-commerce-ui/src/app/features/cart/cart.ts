
import {
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartComponent implements OnInit {

  private cartService = inject(CartService);

  cart$ = this.cartService.cart$;

  message = '';
  loading = signal(false);

  ngOnInit(): void {

    this.loading.set(true);
    this.message = '';

    this.cartService.loadCart().subscribe({
      next: () => {
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.message = 'Unable to load your cart.';
      }
    });
  }

  updateQuantity(itemId: number, quantity: number): void {

    if (!Number.isInteger(quantity) || quantity < 1) {
      this.message = 'Quantity must be a positive whole number.';
      return;
    }

    this.message = '';

    this.cartService.updateItem(
      itemId,
      { quantity }
    ).subscribe({
      error: error => {
        this.message =
          error.error?.message ||
          error.error ||
          'Unable to update quantity.';
      }
    });
  }

  removeItem(itemId: number): void {

    this.message = '';

    this.cartService.removeItem(itemId).subscribe({
      error: error => {
        this.message =
          error.error?.message ||
          error.error ||
          'Unable to remove item.';
      }
    });
  }
}
