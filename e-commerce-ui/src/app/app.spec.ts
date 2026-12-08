
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach } from 'vitest';

import { App } from './app';

describe('App Component', () => {

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should create application', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display application title', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent)
      .toContain('E-Commerce Application');
  });

  it('should display Products and Categories navigation', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;

    expect(content).toContain('Products');
    expect(content).toContain('Categories');
  });
});
