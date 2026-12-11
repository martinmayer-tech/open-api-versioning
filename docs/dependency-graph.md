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
```

## Notes

- No component depends on another component.
- Library dependencies are in `src/python-fastapi-versions/docs/dependencies.md`, `src/typescript-nestjs-versions/docs/dependencies.md`, `src/go-versions/docs/dependencies.md`, `src/php-laravel-versions/docs/dependencies.md`, `src/dotnet-aspnet-versions/docs/dependencies.md`, `src/java-spring-versions/docs/dependencies.md`, and `src/rust-axum-versions/docs/dependencies.md`.
- The FastAPI, NestJS, Go, Laravel, ASP.NET Core, and Spring Boot retirement headers use only built-in date formatting and add no dependency.
- The axum retirement headers use `httpdate`, which `Cargo.lock` already held through `hyper`.
- The NestJS `.npmrc` turns off package install scripts (ADR-0031).
- The Go component pins its exact Go release in CI and runs `govulncheck` (ADR-0032).
- The Laravel component pins its PHP minor and Composer release in CI and runs `composer audit` (ADR-0033).
- The ASP.NET component pins its SDK band in CI, so each run gets the newest servicing runtime (ADR-0034).
- The Spring Boot component pins a newer Tomcat patch than Spring Boot manages, and CI rescans it every week (ADR-0035).
- The axum component serves through `hyper` and `hyper-util` directly for its connection limits, and CI rescans it every week (ADR-0036).
- The FastAPI component installs hashed locks, and CI scans them with OSV-Scanner (ADR-0030).
