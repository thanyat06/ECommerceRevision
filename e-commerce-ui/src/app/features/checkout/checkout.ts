import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { OrderService } from '../../services/order.service';
import { CartService } from '../../services/cart.service';
import { postalCodeValidator } from '../../shared/validators/postal-code.validator';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class CheckoutComponent {
  private fb = inject(FormBuilder);
  private orderService = inject(OrderService);
  private cartService = inject(CartService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],

    addressLines: this.fb.array([
      this.fb.control('', [
        Validators.required,
        Validators.maxLength(200)
      ]),
      this.fb.control('', Validators.maxLength(200))
    ]),

    city: ['', [Validators.required, Validators.maxLength(60)]],
    state: ['', [Validators.required, Validators.maxLength(60)]],

    postalCode: ['', [
      Validators.required,
      postalCodeValidator()
    ]],

    paymentMethod: ['UPI', Validators.required]
  });

  get addressLines(): FormArray {
    return this.form.get('addressLines') as FormArray;
  }

  get fullName() {
    return this.form.get('fullName');
  }

  get postalCode() {
    return this.form.get('postalCode');
  }

  submit(): void {
    this.error.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    const value = this.form.getRawValue();

    const request = {
      fullName: value.fullName!,
      addressLine1: value.addressLines[0]!,
      addressLine2: value.addressLines[1]!,
      city: value.city!,
      state: value.state!,
      postalCode: value.postalCode!,
      paymentMethod: value.paymentMethod as
        'UPI' | 'Card' | 'CashOnDelivery'
    };

    this.orderService.checkout(request)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: order => {
          this.cartService.clearCartState();

          this.router.navigate([
            '/orders',
            order.orderId
          ]);
        },
        error: error => {
          this.error.set(
            error.error?.message || 'Unable to complete checkout.'
          );
        }
      });
  }
}