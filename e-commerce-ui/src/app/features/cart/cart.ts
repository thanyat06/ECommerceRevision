import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartComponent implements OnInit {
  private cartService = inject(CartService);

  cart$ = this.cartService.cart$;
  message = '';

  ngOnInit(): void {
    this.cartService.loadCart().subscribe({
      error: () => this.message = 'Unable to load your cart.'
    });
  }

  updateQuantity(itemId: number, quantity: number): void {
    if (quantity < 1) return;

    this.cartService.updateItem(itemId, { quantity }).subscribe({
      error: error =>
        this.message = error.error || 'Unable to update quantity.'
    });
  }

  removeItem(itemId: number): void {
    this.cartService.removeItem(itemId).subscribe({
      error: () => this.message = 'Unable to remove item.'
    });
  }
}