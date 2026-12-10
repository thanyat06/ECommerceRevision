import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { CartService } from './cart.service';
import { environment } from '../../environments/environment';

describe('CartService', () => {
  let service: CartService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(CartService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should load cart', () => {
    const mockCart = {
      cartId: 1,
      items: [],
      totalItems: 0,
      totalAmount: 0
    };

    service.loadCart().subscribe(cart => {
      expect(cart).toEqual(mockCart);
    });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/cart`
    );

    expect(request.request.method).toBe('GET');
    request.flush(mockCart);
  });

  it('should add an item to cart', () => {
    const mockCart = {
      cartId: 1,
      items: [],
      totalItems: 1,
      totalAmount: 100
    };

    service.addItem({ productId: 1, quantity: 1 })
      .subscribe(cart => {
        expect(cart.totalItems).toBe(1);
      });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/cart/items`
    );

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      productId: 1,
      quantity: 1
    });

    request.flush(mockCart);
  });
});