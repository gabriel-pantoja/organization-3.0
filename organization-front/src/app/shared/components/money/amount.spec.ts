import { maskAmount, toAmountText, toCents } from './amount';

describe('amount', () => {
  it('reads reais as integer cents', () => {
    expect(toCents('1.234,56')).toBe(123456);
    expect(toCents('1234,5')).toBe(123450);
    expect(toCents(' 10 ')).toBe(1000);
    expect(toCents('0,07')).toBe(7);
  });

  it('refuses other formats', () => {
    for (const text of ['', 'abc', '12.50', '1,234', '-5', '1.23,00']) {
      expect(toCents(text)).toBeNull();
    }
  });

  it('writes cents back to the field format', () => {
    expect(toAmountText(123456)).toBe('1.234,56');
    expect(toAmountText(100000000)).toBe('1.000.000,00');
    expect(toAmountText(7)).toBe('0,07');
  });

  it('masks typed digits as cents', () => {
    expect(maskAmount('187000')).toBe('1.870,00');
    expect(maskAmount('1.870,005')).toBe('18.700,05');
    expect(maskAmount('7')).toBe('0,07');
    expect(maskAmount('1234567890123')).toBe('1.234.567.890,12');
  });

  it('empties the mask when there is no value', () => {
    for (const text of ['', 'abc', '0', '0,0']) {
      expect(maskAmount(text)).toBe('');
    }
  });
});
