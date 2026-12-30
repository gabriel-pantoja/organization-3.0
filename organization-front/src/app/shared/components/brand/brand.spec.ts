import { TestBed } from '@angular/core/testing';
import { Brand } from './brand';

describe('Brand', () => {
  it('shows the name and hides the decorative symbol from screen readers', async () => {
    const fixture = TestBed.createComponent(Brand);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect(host.textContent?.trim()).toBe('organization');
    expect(host.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });
});
