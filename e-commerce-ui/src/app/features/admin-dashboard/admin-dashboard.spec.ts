import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { AdminDashboardComponent } from './admin-dashboard';
import { AdminDashboardService } from '../../services/admin-dashboard.service';

describe('AdminDashboardComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [
        AdminDashboardService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();
  });

  it('should create the dashboard component', () => {
    const fixture = TestBed.createComponent(AdminDashboardComponent);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should request dashboard data on initialization', () => {
    const service = TestBed.inject(AdminDashboardService);
    const loadSpy = vi.spyOn(service, 'loadDashboard');

    const fixture = TestBed.createComponent(AdminDashboardComponent);
    fixture.detectChanges();

    expect(loadSpy).toHaveBeenCalled();
  });
});