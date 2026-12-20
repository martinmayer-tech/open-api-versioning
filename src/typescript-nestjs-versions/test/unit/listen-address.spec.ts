import { listenAddress } from '../../src/listen-address';

describe('listenAddress', () => {
  it('req-003 AC-2 defaults to port 3000 when PORT is unset', () => {
    expect(listenAddress({})).toEqual({ host: '127.0.0.1', port: 3000 });
  });

  it.each([
    ['1', 1],
    ['8080', 8080],
    ['65535', 65535],
  ])('req-003 AC-2 accepts PORT %s', (value, port) => {
    expect(listenAddress({ PORT: value })).toEqual({ host: '127.0.0.1', port });
  });

  it.each(['', 'abc', '0', '65536', '99999', '+80', '080', ' 80', '8080x', '-1', '1.5'])(
    'req-003 AC-1 rejects PORT %j',
    (value) => {
      expect(() => listenAddress({ PORT: value })).toThrow(
        `PORT must be a whole number from 1 to 65535, not ${JSON.stringify(value)}.`,
      );
    },
  );

  it('req-003 quotes at most 16 characters of a long PORT', () => {
    const value = '9'.repeat(100);
    expect(() => listenAddress({ PORT: value })).toThrow(
      `PORT must be a whole number from 1 to 65535, not ${JSON.stringify('9'.repeat(16))}.`,
    );
  });
});
