# Risk - typescript-nestjs-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| A stray `vN` folder becomes a live version | low | low | The loader needs a `v` plus digits name and a `VersionModule` export |
| A bundler drops the version folders | low | medium | The loader reads the file system at start-up, so the build keeps them (ADR-0006) |
| A NestJS or TypeScript release changes decorator handling | low | medium | Exact version pins in `package.json` |
| A dependency gains a known high CVE | low | medium | `npm audit` runs in P3 |
| Someone exposes the app to a public network | low | medium | The README warns that no auth exists (ADR-0004) |
