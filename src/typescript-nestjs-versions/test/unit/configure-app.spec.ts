import { INestApplication } from '@nestjs/common';
import type { IncomingMessage, ServerResponse } from 'http';
import { configureApp } from '../../src/configure-app';
import { Retirement } from '../../src/versions/retirement';

type Middleware = (req: IncomingMessage, res: ServerResponse, next: () => void) => void;

// 0000037 REQ-001: each middleware branch, the missing req.url included, with no server.
describe('configureApp middleware', () => {
  let middleware: Middleware;
  beforeAll(() => {
    const app = {
      getHttpAdapter: () => ({ getInstance: () => ({ disable: jest.fn() }) }),
      use: (fn: Middleware) => (middleware = fn),
      setGlobalPrefix: jest.fn(),
      enableVersioning: jest.fn(),
    } as unknown as INestApplication;
    const retiring = new Retirement(new Date(Date.UTC(2030, 0, 1)), new Date(Date.UTC(2031, 0, 1)));
    configureApp(app, new Map([['v1', retiring]]));
  });

  function run(req: Partial<IncomingMessage>) {
    const headers: Record<string, string | number> = {};
    const res = {
      statusCode: 200,
      setHeader: (name: string, value: string | number) => (headers[name.toLowerCase()] = value),
      end: jest.fn(),
    };
    const next = jest.fn();
    middleware(req as IncomingMessage, res as unknown as ServerResponse, next);
    return { headers, res, next };
  }

  it('req-001 a request with no url and one loopback Host passes on', () => {
    const { headers, next, res } = run({ rawHeaders: ['Host', 'localhost'], headers: { host: 'localhost' } });
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.end).not.toHaveBeenCalled();
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['deprecation']).toBeUndefined();
  });

  it('req-001 a request with no url and a foreign Host gets the JSON 400', () => {
    const { headers, next, res } = run({ rawHeaders: ['Host', 'evil'], headers: { host: 'evil' } });
    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(400);
    expect(headers['content-type']).toBe('application/json');
    expect(JSON.parse(res.end.mock.calls[0][0])).toEqual({
      error: { code: 'HOST_NOT_ALLOWED', message: 'The Host header is not a loopback name.' },
    });
  });

  it('req-001 a request with no Host gets the JSON 400', () => {
    const { next, res } = run({ url: '/api/v1/users/1', rawHeaders: [], headers: {} });
    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(400);
  });

  it('req-001 two Host entries get the JSON 400 with the retirement headers', () => {
    const { headers, next, res } = run({
      url: '/API/V1/users/1?x=1',
      rawHeaders: ['Host', 'localhost', 'host', 'localhost'],
      headers: { host: 'localhost' },
    });
    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(400);
    expect(headers['deprecation']).toBeDefined();
    expect(headers['sunset']).toBeDefined();
  });

  it('req-001 a loopback request on a retiring path passes with the headers', () => {
    const { headers, next } = run({
      url: '/api/v1/users/1',
      rawHeaders: ['Host', '127.0.0.1:3000'],
      headers: { host: '127.0.0.1:3000' },
    });
    expect(next).toHaveBeenCalledTimes(1);
    expect(headers['deprecation']).toBeDefined();
  });

  it('0000037 P3 an absolute-form target gets the JSON 400, whatever its authority', () => {
    for (const url of ['http://evil.example/api/v1/users/1', 'http://localhost/api/v1/users/1', '*']) {
      const { next, res } = run({ url, rawHeaders: ['Host', 'localhost'], headers: { host: 'localhost' } });
      expect(next).not.toHaveBeenCalled();
      expect(res.statusCode).toBe(400);
    }
  });
});
