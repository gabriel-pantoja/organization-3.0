import { today } from './today.js';

describe('today', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['2027-01-01T02:59:59Z', '2026-12-31'],
    ['2027-01-01T03:00:00Z', '2027-01-01'],
  ])('should use the day in São Paulo at %s', (instant, day) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(instant));

    expect(today()).toBe(day);
  });
});
