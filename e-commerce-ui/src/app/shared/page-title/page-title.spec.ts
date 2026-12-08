
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';

import { PageTitle } from './page-title';

describe('PageTitle', () => {

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageTitle]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PageTitle);

    fixture.componentRef.setInput('title', 'Products');
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display title', () => {
    const fixture = TestBed.createComponent(PageTitle);

    fixture.componentRef.setInput('title', 'Products');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent)
      .toContain('Products');
  });

  it('should display subtitle', () => {
    const fixture = TestBed.createComponent(PageTitle);

    fixture.componentRef.setInput('title', 'Products');
    fixture.componentRef.setInput('subtitle', 'Available products');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent)
      .toContain('Available products');
  });

});
