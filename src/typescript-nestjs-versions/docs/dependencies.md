# Dependencies - typescript-nestjs-versions

## Component dependencies

None. The component calls no other component and no component calls it.

## Runtime libraries

| Library | Version |
|---------|---------|
| `@nestjs/common` | 12.6.3 |
| `@nestjs/core` | 12.6.3 |
| `@nestjs/platform-express` | 12.6.3 |
| `reflect-metadata` | 0.2.2 |
| `rxjs` | 7.8.2 |

## Development libraries

| Library | Version |
|---------|---------|
| `@nestjs/testing` | 12.6.3 |
| `@swc/core` | 1.16.30 |
| `@swc/jest` | 0.2.39 |
| `@types/jest` | 30.0.0 |
| `@types/node` | 26.6.11 |
| `@types/supertest` | 7.2.1 |
| `jest` | 30.5.2 |
| `supertest` | 7.3.2 |
| `typescript` | 7.0.2 |

## Notes

NestJS 12 ships as ESM only. Jest runs CommonJS, so `jest.config.js` has `@swc/jest` compile the `@nestjs` packages (ADR-0006, revision). The built app needs a Node release that can `require()` ESM, such as Node 22.

`package.json` and `package-lock.json` pin each version. `.npmrc` sets `ignore-scripts=true`, so `npm ci` runs no package install script (ADR-0031). CI runs `npm audit --omit=dev --audit-level=high` after the install.
