import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { AdminDashboardService } from './admin-dashboard.service';
import { environment } from '../../environments/environment';

describe('AdminDashboardService', () => {
  let service: AdminDashboardService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AdminDashboardService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AdminDashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load dashboard data', () => {
    const mockDashboard = {
      totalProducts: 10,
      totalUsers: 5,
      totalOrders: 8,
      totalRevenue: 25000,
      lowStockProducts: 2,
      pendingOrders: 3,
      recentOrders: [],
      topSellingProducts: []
    };

    service.loadDashboard();

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/admin/dashboard`
    );

    expect(request.request.method).toBe('GET');

    request.flush(mockDashboard);

    expect(service.dashboard()).toEqual(mockDashboard);
    expect(service.loading()).toBe(false);
  });

  it('should handle dashboard API errors', () => {
    service.loadDashboard();

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/admin/dashboard`
    );

    request.flush(
      { message: 'Server error' },
      { status: 500, statusText: 'Server Error' }
    );

    expect(service.error()).toBe('Unable to load dashboard data.');
    expect(service.loading()).toBe(false);
  });
});