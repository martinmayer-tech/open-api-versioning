# Risk - typescript-nestjs-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| A stray `vN` folder becomes a live version | low | low | The loader needs a `v1`-style name and a `VersionModule` class, or start-up stops (ADR-0041) |
| A DNS rebinding page reads the API | low | medium | The host rule refuses any `Host` but the loopback names (ADR-0041) |
| A bundler drops the version folders | low | medium | The loader reads the file system at start-up, so the build keeps them (ADR-0006) |
| A NestJS or TypeScript release changes decorator handling | low | medium | Exact version pins in `package.json` |
| A dependency gains a known high CVE | low | medium | CI runs `npm audit --omit=dev --audit-level=high` |
| A package runs a harmful install script | low | medium | `.npmrc` turns off install scripts (ADR-0031) |
| Someone exposes the app to a public network | low | medium | The README warns that no auth exists (ADR-0004) |
