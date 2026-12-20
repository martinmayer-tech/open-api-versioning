import { INestApplication, VersioningType } from '@nestjs/common';
import type { IncomingMessage, ServerResponse } from 'http';
import { countHostHeaders, isAllowedHost } from './host-rule';
import { loadRetirements } from './versions/load-version-modules';
import { Retirement } from './versions/retirement';

// ADR-0041 TS-01: a DNS rebinding page sends its own name, so only one loopback Host passes.
const HOST_NOT_ALLOWED = JSON.stringify({
  error: { code: 'HOST_NOT_ALLOWED', message: 'The Host header is not a loopback name.' },
});

export function configureApp(
  app: INestApplication,
  retirements: Map<string, Retirement> = loadRetirements(),
): INestApplication {
  const retiring = [...retirements].map(([name, retirement]) => ({
    prefix: `/api/${name}/`,
    headers: retirement.headers(),
  }));
  // Express runs this before the router, so filter and pipe errors keep the headers.
  // Express matches routes without regard to case, so the prefix check ignores case too.
  // ADR-0031: no framework banner, and no browser reads a response as another content type.
  app.getHttpAdapter().getInstance().disable('x-powered-by');
  app.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const path = (req.url ?? '').split('?')[0].toLowerCase();
    const match = retiring.find((r) => path.startsWith(r.prefix));
    if (match) {
      for (const [name, value] of Object.entries(match.headers)) res.setHeader(name, value);
    }
    // An absolute-form target such as http://host/path carries its own authority, so only origin-form passes.
    const originForm = req.url === undefined || req.url.startsWith('/');
    if (!originForm || countHostHeaders(req.rawHeaders) !== 1 || !isAllowedHost(req.headers.host)) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(HOST_NOT_ALLOWED);
      return;
    }
    next();
  });
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI });
  return app;
}
