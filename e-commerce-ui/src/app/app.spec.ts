import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { App } from './app';
import { HealthService } from './services/health.service';

describe('App Component', () => {

  const healthServiceMock = {
    checkApi: vi.fn().mockReturnValue(
      of({ status: 'API is running' })
    ),
    checkDatabase: vi.fn().mockReturnValue(
      of({ status: 'Database connected successfully' })
    )
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: HealthService,
          useValue: healthServiceMock
        }
      ]
    }).compileComponents();
  });

  it('should create the application', () => {
    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display application title', () => {
    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent)
      .toContain('E-Commerce Application');
  });

  it('should call API and database health checks', () => {
    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    expect(healthServiceMock.checkApi).toHaveBeenCalledOnce();
    expect(healthServiceMock.checkDatabase).toHaveBeenCalledOnce();
  });

  it('should display successful connection status', () => {
    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent)
      .toContain('API is running');

    expect(fixture.nativeElement.textContent)
      .toContain('Database connected successfully');
  });
});