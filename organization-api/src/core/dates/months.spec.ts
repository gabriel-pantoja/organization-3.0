import { addMonths, daysOf } from './months.js';

describe('months', () => {
  it('should add months across the year change', () => {
    expect(addMonths('2027-01', -5)).toBe('2026-08');
    expect(addMonths('2027-12', 1)).toBe('2028-01');
  });

  it('should give the first and last day of a month', () => {
    expect(daysOf('2027-02')).toEqual(['2027-02-01', '2027-02-28']);
    expect(daysOf('2028-02')).toEqual(['2028-02-01', '2028-02-29']);
    expect(daysOf('2027-12')).toEqual(['2027-12-01', '2027-12-31']);
  });
});
