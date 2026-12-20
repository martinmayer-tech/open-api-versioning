// 0000037 REQ-001: a loopback name in any case, with an optional port from 1 to 65535.
const LOOPBACK = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::([1-9][0-9]{0,4}))?$/i;
const MAX_PORT = 65535;

export function isAllowedHost(host: string | undefined): boolean {
  const match = LOOPBACK.exec(host ?? '');
  if (!match) return false;
  return match[1] === undefined || Number(match[1]) <= MAX_PORT;
}

// Node keeps only the first Host in req.headers, so the count reads the raw name and value pairs.
export function countHostHeaders(rawHeaders: readonly string[]): number {
  let count = 0;
  for (let i = 0; i < rawHeaders.length; i += 2) {
    if (rawHeaders[i].toLowerCase() === 'host') count += 1;
  }
  return count;
}
