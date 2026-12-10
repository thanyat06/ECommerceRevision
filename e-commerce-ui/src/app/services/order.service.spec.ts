import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { OrderService } from './order.service';
import { environment } from '../../environments/environment';

describe('OrderService', () => {
  let service: OrderService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(OrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should create an order through checkout', () => {
    const mockOrder = {
      orderId: 101,
      orderDate: '2026-12-10',
      totalAmount: 1000,
      orderStatus: 'Confirmed',
      shippingAddress: 'Test Address',
      paymentMethod: 'UPI',
      paymentStatus: 'Completed',
      items: []
    };

    service.checkout({
      fullName: 'Test Customer',
      addressLine1: 'Street 1',
      addressLine2: '',
      city: 'Chennai',
      state: 'Tamil Nadu',
      postalCode: '600001',
      paymentMethod: 'UPI'
    }).subscribe(order => {
      expect(order.orderId).toBe(101);
    });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/orders/checkout`
    );

    expect(request.request.method).toBe('POST');
    request.flush(mockOrder);

    expect(service.selectedOrder()?.orderId).toBe(101);
    expect(service.loading()).toBe(false);
  });

  it('should load order history', () => {
    service.loadOrders().subscribe(orders => {
      expect(orders.length).toBe(1);
    });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/orders`
    );

    expect(request.request.method).toBe('GET');

    request.flush([{
      orderId: 101,
      orderDate: '2026-12-10',
      totalAmount: 1000,
      orderStatus: 'Confirmed',
      shippingAddress: 'Test Address',
      paymentMethod: 'UPI',
      paymentStatus: 'Completed',
      items: []
    }]);

    expect(service.orders().length).toBe(1);
  });
});