# Version Separation Comparison

FastAPI and ASP.NET Core separate major API versions most cleanly and cost the least of the seven to maintain and govern. They share the lowest rank sum, 9. NestJS follows on 12, and Go comes last with 23.

`version-separation-metrics` measures each prototype from its code and from the cited facts in `src/version-separation-metrics/evidence.json` (ADR-0037). CI runs `node src/version-separation-metrics/cli.mjs --check`. The check fails the build when the table below differs from the code.

## Ranking

Each cell shows the value, then the rank in brackets. Lower is better on every criterion. Ties share the lower rank. The rank sum adds the six ranks. If two prototypes tie on the rank sum, the one with fewer add-a-version steps places higher. Next come fewer central references, then name order.

<!-- metrics:start -->
| Place | Prototype | Central refs | Wiring lines | v2 module lines | Retirement outside v1 | Add-a-version steps | Missing guards | Rank sum |
|---|---|---|---|---|---|---|---|---|
| 1 | `dotnet-aspnet-versions` | 0 (1) | 129 (4) | 16 (1) | 0 (1) | 0 (1) | 0 (1) | 9 |
| 2 | `python-fastapi-versions` | 0 (1) | 59 (1) | 20 (4) | 0 (1) | 0 (1) | 0 (1) | 9 |
| 3 | `typescript-nestjs-versions` | 0 (1) | 109 (3) | 26 (5) | 0 (1) | 0 (1) | 0 (1) | 12 |
| 4 | `php-laravel-versions` | 0 (1) | 107 (2) | 19 (3) | 0 (1) | 0 (1) | 2 (7) | 15 |
| 5 | `java-spring-versions` | 0 (1) | 146 (5) | 27 (6) | 0 (1) | 1 (5) | 0 (1) | 19 |
| 6 | `rust-axum-versions` | 0 (1) | 171 (6) | 28 (7) | 0 (1) | 1 (5) | 0 (1) | 21 |
| 7 | `go-versions` | 2 (7) | 207 (7) | 17 (2) | 0 (1) | 1 (5) | 0 (1) | 23 |
<!-- metrics:end -->

## Criteria

### Central references

This criterion counts code lines outside the version folders that name a version, such as `v1`. A central reference is a line that someone must edit when a version comes or goes. Comment lines do not count.

- Only Go has any: two lines in `internal/versions/all/all_gen.go` import `v1` and `v2` by path. A generator writes the file, and the repo commits it. A stale copy hides an added version.
- The other six find their versions at start-up or build time, so no committed code lists them.

### Wiring size

This criterion counts code lines outside the version folders that find, register, or mount versions, or that add the retirement headers. `evidence.json` cites each file. Where a file also holds other code, it adds the exact line ranges. Less wiring means less custom code to own.

- FastAPI has the least, 59 lines: `discover_versions` in `app/main.py`, the header code in `app/security.py`, and the `Retirement` type.
- Laravel shows 107 lines, NestJS 109, ASP.NET Core 129, and Spring Boot 146.
- axum needs 171 lines. Rust has no run-time reflection, so a build script writes the module list.
- Go needs the most, 207 lines. It adds a registry, a generator, and a command that runs the generator.
- A cited range counts wiring statements only, not imports (ADR-0046). Host rules and `nosniff` do not count.

### Version module size

This criterion counts code lines in the v2 folder, the version with no retirement. A smaller module means less boilerplate to copy for each added version.

- ASP.NET Core has the smallest module, 16 lines: one controller and one record.
- axum has the largest, 28 lines. Each file repeats the imports, the handler, and the trait implementation.

### Retirement locality

This criterion checks whether the v1 folder itself declares the v1 deprecation and sunset dates. All seven do, so this criterion does not separate them. It stays in the table so that a regression shows.

### Add-a-version steps

This criterion counts the edits outside the added folder that a third version needs, plus any extra command. `evidence.json` cites a file for each step.

- FastAPI, NestJS, Laravel, and ASP.NET Core need none. ADR-0043 dropped the fixed controller count from the ASP.NET Core convention test.
- Go needs `go generate`, as its README states.
- Spring Boot and axum each need one test edit. A convention test asserts the exact count or list of versions: `ConventionTest.java` and `tests/convention.rs`.
- Every prototype also needs edits to its OpenAPI spec and its per-version tests. Those steps are the same for all seven, so the count leaves them out.

### Guard rails

This criterion counts the guard kinds that no cited test proves. It checks three kinds:

1. An added version folder joins with no central edit.
2. Version modules do not import each other.
3. A badly named version raises an error instead of passing in silence.

Six prototypes prove all three after rows 24 to 30. Laravel proves only the first.

| Prototype | Joins with no edit | Versions stay apart | Bad name fails |
|-----------|--------------------|---------------------|----------------|
| FastAPI | `tests/api/test_discovery.py` | `tests/api/test_isolation.py` | `tests/api/test_discovery.py` |
| NestJS | `test/api/loading.spec.ts` | `test/api/loading.spec.ts` | `test/unit/load-version-modules.spec.ts` |
| ASP.NET Core | `Api.Tests/ConventionTests.cs` | `Api.Tests/IsolationTests.cs` | `Api.Tests/StartupCheckTests.cs` |
| Spring Boot | `src/test/java/apiversions/ConventionTest.java` | `src/test/java/apiversions/IsolationTest.java` | `src/test/java/apiversions/ApplicationTest.java` |
| axum | `tests/convention.rs` | `tests/isolation.rs` | `tests/discovery_safety.rs` |
| Go | `internal/genversions/genversions_test.go` | `internal/versions/isolation_test.go` | `internal/versions/registry_test.go` |
| Laravel | `tests/Feature/VersionLoadingTest.php` | none | none |

## Recommendation

FastAPI and ASP.NET Core share first place on the rank sum. The table lists ASP.NET Core first only by name order, so the choice depends on the stack (ADR-0046).

On a dynamic stack, use the FastAPI pattern as the reference design. Each version is one package that holds its retirement dates. Start-up finds each package by name. It has the least wiring code and needs no edit outside the added folder. Start-up stops on a misnamed package, and a test proves that versions stay apart (ADR-0040).

On a compiled stack, prefer ASP.NET Core. Its namespace convention comes from the framework, and its version module is the smallest. An added version needs no test edit. Start-up stops on a bad namespace, and a test proves that versions stay apart (ADR-0043).

Avoid the Go pattern if a team adds versions often. The generated import list and its extra command make it the costliest to govern.

## Per-prototype notes

| Prototype | How a version joins | Main maintenance risk |
|-----------|---------------------|-----------------------|
| FastAPI | `pkgutil` finds `app/api/vN` packages | A valid `vN` folder goes live with no review step |
| NestJS | A loader `require`s `src/versions/vN/version.module` | The controller repeats its version number by hand |
| ASP.NET Core | `VersionByNamespaceConvention` reads `Api.Versions.VN` | A controller outside a `VN` namespace gets no route. Under `Api.Versions`, start-up stops on such a namespace (ADR-0043) |
| Laravel | A service provider globs `app/Versions/V*/routes.php` | The provider skips a folder with no `routes.php` and gives no warning |
| axum | `build.rs` writes the module list from `src/versions/vN.rs` | The version list exists only in build output |
| Spring Boot | A custom handler mapping reads the `versions.vN` package | It overrides a protected Spring method that a minor release may change |
| Go | Each `vN` package registers in `init()`, linked by a generated file | A missed `go generate` hides an added version, though a test catches it |

## Limits of the method

- The measures are static. They miss run-time costs such as start-up scan time.
- The comment filter works per line. A block comment line with no leading marker counts as code.
- Rank sums weigh every criterion the same. A team that values one criterion more should read its column.
- The manual facts in `evidence.json` can go stale while their files still exist. Review them when a prototype changes its version mechanism.
