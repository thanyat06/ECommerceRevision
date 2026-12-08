
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { Highlight } from './highlight';

@Component({
  standalone: true,
  imports: [Highlight],
  template: `<div appHighlight>Hover me</div>`
})
class TestHost {}

describe('Highlight', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost]
    }).compileComponents();
  });

  it('should create directive on host element', () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();

    const element = fixture.nativeElement.querySelector('div');

    expect(element).toBeTruthy();
    expect(element.textContent).toContain('Hover me');
  });
});
