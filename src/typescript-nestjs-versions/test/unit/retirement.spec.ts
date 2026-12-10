import { Retirement } from '../../src/versions/retirement';

const DEPRECATED = new Date(Date.UTC(2026, 11, 1, 0, 0, 0));
const SUNSET = new Date(Date.UTC(2027, 5, 30, 23, 59, 59));

describe('Retirement', () => {
  it('req-002 AC-1 formats Deprecation as epoch seconds', () => {
    expect(new Retirement(DEPRECATED, SUNSET).headers().Deprecation).toBe('@1796083200');
  });

  it('req-002 AC-1 formats Sunset as an IMF-fixdate in GMT', () => {
    expect(new Retirement(DEPRECATED, SUNSET).headers().Sunset).toBe(
      'Wed, 30 Jun 2027 23:59:59 GMT',
    );
  });

  it('req-002 drops milliseconds from the Deprecation value', () => {
    const withMs = new Date(DEPRECATED.getTime() + 999);
    expect(new Retirement(withMs, SUNSET).headers().Deprecation).toBe('@1796083200');
  });

  it('req-002 refuses a sunset that is not after the deprecation', () => {
    expect(() => new Retirement(SUNSET, DEPRECATED)).toThrow(/after/);
    expect(() => new Retirement(SUNSET, SUNSET)).toThrow(/after/);
  });

  it('req-002 refuses an invalid date', () => {
    expect(() => new Retirement(new Date('not a date'), SUNSET)).toThrow(/valid/);
    expect(() => new Retirement(DEPRECATED, new Date(Number.NaN))).toThrow(/valid/);
  });
});
