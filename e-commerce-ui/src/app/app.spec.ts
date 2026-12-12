
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { App } from './app';
import { AuthService } from './services/auth.service';
import { HealthService } from './services/health.service';

describe('App Component', () => {

  const authServiceMock = {
    userRole: vi.fn().mockReturnValue(null)
  };

  const healthServiceMock = {
    checkApi: vi.fn().mockReturnValue(
      of({ status: 'API is running' })
    ),

    checkDatabase: vi.fn().mockReturnValue(
      of({ status: 'Database connected' })
    )
  };

  beforeEach(async () => {

    authServiceMock.userRole.mockReturnValue(null);

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authServiceMock
        },
        {
          provide: HealthService,
          useValue: healthServiceMock
        }
      ]
    }).compileComponents();

  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display application title', () => {
    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent)
    .toContain('E-Commerce');
  });

  it('should display Products and Categories navigation', () => {
    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;

    expect(content).toContain('Products');
    expect(content).toContain('Categories');
  });

});
