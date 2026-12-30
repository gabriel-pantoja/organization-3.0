import { TestBed } from '@angular/core/testing';
import { CalendarService, addMonths } from './calendar';

describe('CalendarService', () => {
  afterEach(() => vi.useRealTimers());

  it('gives today in São Paulo, not in UTC', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    // 01h de 1º de janeiro em UTC ainda é 31 de dezembro em São Paulo.
    vi.setSystemTime(new Date('2027-01-01T01:00:00Z'));

    expect(TestBed.inject(CalendarService).today()).toBe('2026-12-31');
  });

  it('gives the time in São Paulo, with two digits', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-01T03:05:00Z'));

    expect(TestBed.inject(CalendarService).timeNow()).toBe('00:05');
  });

  it('adds months across years', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2027-01', -1)).toBe('2026-12');
    expect(addMonths('2026-01', 14)).toBe('2027-03');
  });
});
