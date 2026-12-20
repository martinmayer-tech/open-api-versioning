import { countHostHeaders, isAllowedHost } from '../../src/host-rule';

// 0000037 REQ-001: only a loopback name, with an optional port from 1 to 65535, passes.
describe('host rule', () => {
  it.each([
    'localhost',
    'localhost:3000',
    'LocalHost:1',
    'LOCALHOST',
    '127.0.0.1',
    '127.0.0.1:65535',
    '[::1]',
    '[::1]:3000',
  ])('req-001 AC-2 allows %s', (host) => {
    expect(isAllowedHost(host)).toBe(true);
  });

  it.each([
    undefined,
    '',
    'attacker.example',
    'attacker.example:3000',
    'localhost.attacker.example',
    '127.0.0.1.nip.io',
    'localhost:0',
    'localhost:65536',
    'localhost:99999',
    'localhost:03000',
    'localhost:',
    '::1',
    '127.0.0.2',
    ' localhost',
    'localhost ',
  ])('req-001 AC-1 refuses %p', (host) => {
    expect(isAllowedHost(host)).toBe(false);
  });

  it.each([
    [[], 0],
    [['Accept', '*/*'], 0],
    [['Host', 'localhost'], 1],
    [['host', 'localhost', 'Accept', 'host', 'HOST', 'attacker.example'], 2],
  ])('req-001 AC-3 counts Host entries in %p', (raw, count) => {
    expect(countHostHeaders(raw as string[])).toBe(count);
  });
});
