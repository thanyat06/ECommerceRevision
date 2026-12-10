
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { of, throwError } from 'rxjs';

import { CheckoutComponent } from './checkout';
import { OrderService } from '../../services/order.service';
import { CartService } from '../../services/cart.service';

// Stub component for the destination route.
@Component({
  standalone: true,
  template: ''
})
class OrderNavigationStub {}

describe('CheckoutComponent', () => {
  let orderService: {
    checkout: ReturnType<typeof vi.fn>;
  };

  let cartService: {
    clearCartState: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    orderService = {
      checkout: vi.fn()
    };

    cartService = {
      clearCartState: vi.fn()
    };

    TestBed.configureTestingModule({
      imports: [CheckoutComponent],
      providers: [
        provideRouter([
          {
            path: 'orders/:orderId',
            component: OrderNavigationStub
          }
        ]),
        { provide: OrderService, useValue: orderService },
        { provide: CartService, useValue: cartService }
      ]
    });
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(CheckoutComponent);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should reject an invalid checkout form', () => {
    const fixture = TestBed.createComponent(CheckoutComponent);
    const component = fixture.componentInstance;

    component.submit();

    expect(component.form.invalid).toBe(true);
    expect(orderService.checkout).not.toHaveBeenCalled();
  });

  it('should reject an invalid postal code', () => {
    const fixture = TestBed.createComponent(CheckoutComponent);
    const component = fixture.componentInstance;

    component.form.patchValue({
      fullName: 'Test Customer',
      city: 'Chennai',
      state: 'Tamil Nadu',
      postalCode: '123',
      paymentMethod: 'UPI'
    });

    component.addressLines.at(0).setValue('Street 1');

    expect(component.form.invalid).toBe(true);
  });

  it('should submit a valid checkout form', async () => {
    const fixture = TestBed.createComponent(CheckoutComponent);
    const component = fixture.componentInstance;

    component.form.patchValue({
      fullName: 'Test Customer',
      city: 'Chennai',
      state: 'Tamil Nadu',
      postalCode: '600001',
      paymentMethod: 'UPI'
    });

    component.addressLines.at(0).setValue('Street 1');

    orderService.checkout.mockReturnValue(of({
      orderId: 101
    }));

    component.submit();

    await fixture.whenStable();

    expect(orderService.checkout).toHaveBeenCalled();
    expect(cartService.clearCartState).toHaveBeenCalled();
  });

  it('should display checkout errors', () => {
    const fixture = TestBed.createComponent(CheckoutComponent);
    const component = fixture.componentInstance;

    component.form.patchValue({
      fullName: 'Test Customer',
      city: 'Chennai',
      state: 'Tamil Nadu',
      postalCode: '600001',
      paymentMethod: 'UPI'
    });

    component.addressLines.at(0).setValue('Street 1');

    orderService.checkout.mockReturnValue(
      throwError(() => ({
        error: { message: 'Payment failed.' }
      }))
    );

    component.submit();

    expect(component.error()).toBe('Payment failed.');
  });
});
