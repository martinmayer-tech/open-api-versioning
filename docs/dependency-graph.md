# Dependency Graph

## Graph

```mermaid
flowchart LR
    A[python-fastapi-versions]
    B[typescript-nestjs-versions]
    C[go-versions]
    D[php-laravel-versions]
    E[dotnet-aspnet-versions]
    F[java-spring-versions]
    G[rust-axum-versions]
    H[version-separation-metrics]
    H -.->|reads source| A
    H -.->|reads source| B
    H -.->|reads source| C
    H -.->|reads source| D
    H -.->|reads source| E
    H -.->|reads source| F
    H -.->|reads source| G
```

## Notes

- No prototype depends on another component. `version-separation-metrics` reads the prototypes' source files and never calls them (ADR-0037).
- `version-separation-metrics` uses only Node.js built-ins (ADR-0046).
- Library dependencies are in `src/python-fastapi-versions/docs/dependencies.md`, `src/typescript-nestjs-versions/docs/dependencies.md`, `src/go-versions/docs/dependencies.md`, `src/php-laravel-versions/docs/dependencies.md`, `src/dotnet-aspnet-versions/docs/dependencies.md`, `src/java-spring-versions/docs/dependencies.md`, and `src/rust-axum-versions/docs/dependencies.md`.
- The FastAPI, NestJS, Go, Laravel, ASP.NET Core, and Spring Boot retirement headers use only built-in date formatting and add no dependency.
- The axum retirement headers use `httpdate`, which `Cargo.lock` already held through `hyper`.
- The NestJS `.npmrc` turns off package install scripts (ADR-0031). An `overrides` entry pins the dev-only `glob` and `minimatch` to releases without a known advisory (ADR-0041).
- The Go component pins its exact Go release in CI and runs `govulncheck` (ADR-0032). A test fails if one Go version package imports another (ADR-0042).
- The Laravel component pins its PHP minor and Composer release in CI and runs `composer audit` (ADR-0033). Its lock file carries no published advisory (ADR-0039).
- The ASP.NET component pins its SDK band in CI, so each run gets the newest servicing runtime (ADR-0034). Its `nuget.config` maps every package to nuget.org (ADR-0043).
- The Spring Boot component pins a newer Tomcat patch than Spring Boot manages, and CI rescans it every week (ADR-0035). A test fails if one Spring Boot version package uses another (ADR-0044).
- The axum component serves through `hyper` and `hyper-util` for its connection limits. It uses `serde_json` in tests only (ADR-0036, ADR-0045).
- The FastAPI component installs hashed locks, and CI scans them with OSV-Scanner (ADR-0030). Its dev lock adds ruff and mypy, which CI runs (ADR-0040).
