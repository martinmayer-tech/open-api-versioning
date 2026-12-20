# Version Separation Comparison

The FastAPI prototype separates major API versions most cleanly and costs the least of the seven to maintain and govern. It has the lowest rank sum, 10. Laravel, NestJS, and ASP.NET Core share second place on 14, and the tie-break orders them. Go comes last with 23.

`version-separation-metrics` measures each prototype from its code and from the cited facts in `src/version-separation-metrics/evidence.json` (ADR-0037). CI runs `node src/version-separation-metrics/cli.mjs --check`. The check fails the build when the table below differs from the code.

## Ranking

Each cell shows the value, then the rank in brackets. Lower is better on every criterion. Ties share the lower rank. The rank sum adds the six ranks. If two prototypes tie on the rank sum, the one with fewer add-a-version steps places higher. Next come fewer central references, then name order.

<!-- metrics:start -->
| Place | Prototype | Central refs | Wiring lines | v2 module lines | Retirement outside v1 | Add-a-version steps | Missing guards | Rank sum |
|---|---|---|---|---|---|---|---|---|
| 1 | `python-fastapi-versions` | 0 (1) | 40 (1) | 20 (4) | 0 (1) | 0 (1) | 1 (2) | 10 |
| 2 | `php-laravel-versions` | 0 (1) | 107 (3) | 19 (3) | 0 (1) | 0 (1) | 2 (5) | 14 |
| 3 | `typescript-nestjs-versions` | 0 (1) | 128 (4) | 26 (5) | 0 (1) | 0 (1) | 1 (2) | 14 |
| 4 | `dotnet-aspnet-versions` | 0 (1) | 104 (2) | 16 (1) | 0 (1) | 1 (4) | 2 (5) | 14 |
| 5 | `rust-axum-versions` | 0 (1) | 150 (6) | 28 (7) | 0 (1) | 1 (4) | 0 (1) | 20 |
| 6 | `java-spring-versions` | 0 (1) | 142 (5) | 27 (6) | 0 (1) | 1 (4) | 2 (5) | 22 |
| 7 | `go-versions` | 2 (7) | 191 (7) | 17 (2) | 0 (1) | 1 (4) | 1 (2) | 23 |
<!-- metrics:end -->

## Criteria

### Central references

This criterion counts code lines outside the version folders that name a version, such as `v1`. A central reference is a line that someone must edit when a version comes or goes. Comment lines do not count.

- Only Go has any: two lines in `internal/versions/all/all_gen.go` import `v1` and `v2` by path. A generator writes the file, and the repo commits it. A stale copy hides an added version.
- The other six find their versions at start-up or build time, so no committed code lists them.

### Wiring size

This criterion counts code lines outside the version folders that find, register, or mount versions, or that add the retirement headers. `evidence.json` cites each file. Where a file also holds other code, it adds the exact line ranges. Less wiring means less custom code to own.

- FastAPI shows 40 lines: `discover_versions` in `app/main.py` and the `Retirement` type. The figure is provisional. ADR-0040 moved code in `app/main.py` and added `app/security.py`, and roadmap row 31 is due to re-cite the line ranges.
- NestJS shows 128 lines. The figure is provisional. ADR-0041 added the start-up loader checks and the host rule. Roadmap row 31 is due to re-cite the `configure-app.ts` ranges.
- ASP.NET Core shows 104 lines. The figure is provisional. ADR-0043 added the start-up checks and the host rule, and row 31 is due to re-cite the `AppSetup.cs` ranges.
- Go shows 191 lines. It adds a registry, a generator, and a command that runs the generator. The figure is provisional. ADR-0042 moved the retirement headers in `internal/app/app.go` and added the host rule. Row 31 is due to re-cite the ranges.
- axum needs 150 lines. Rust has no run-time reflection, so a build script writes the module list.

### Version module size

This criterion counts code lines in the v2 folder, the version with no retirement. A smaller module means less boilerplate to copy for each added version.

- ASP.NET Core has the smallest module, 16 lines: one controller and one record.
- axum has the largest, 28 lines. Each file repeats the imports, the handler, and the trait implementation.

### Retirement locality

This criterion checks whether the v1 folder itself declares the v1 deprecation and sunset dates. All seven do, so this criterion does not separate them. It stays in the table so that a regression shows.

### Add-a-version steps

This criterion counts the edits outside the added folder that a third version needs, plus any extra command. `evidence.json` cites a file for each step.

- FastAPI, NestJS, and Laravel need none.
- Go needs `go generate`, as its README states.
- Spring Boot and axum each need one test edit. A convention test asserts the exact count or list of versions: `ConventionTest.java` and `tests/convention.rs`. ASP.NET Core needed one in `ConventionTests.cs` until ADR-0043, and row 31 is due to recount it.
- Every prototype also needs edits to its OpenAPI spec and its per-version tests. Those steps are the same for all seven, so the count leaves them out.

### Guard rails

This criterion counts the guard kinds that no cited test proves. It checks three kinds:

1. An added version folder joins with no central edit.
2. Version modules do not import each other.
3. A badly named version raises an error instead of passing in silence.

axum proves all three. FastAPI and NestJS prove the first two. Go proves the first and third. ASP.NET Core, Spring Boot, and Laravel prove only the first.

| Prototype | Joins with no edit | Versions stay apart | Bad name fails |
|-----------|--------------------|---------------------|----------------|
| axum | `tests/convention.rs` | `tests/convention.rs` | `tests/discovery_safety.rs` |
| FastAPI | `tests/api/test_discovery.py` | `tests/api/test_discovery.py` | none |
| NestJS | `test/api/loading.spec.ts` | `test/api/loading.spec.ts` | none |
| Go | `internal/genversions/genversions_test.go` | none | `internal/versions/registry_test.go` |
| ASP.NET Core | `Api.Tests/ConventionTests.cs` | none | none |
| Spring Boot | `src/test/java/apiversions/ConventionTest.java` | none | none |
| Laravel | `tests/Feature/VersionLoadingTest.php` | none | none |

## Recommendation

Use the FastAPI pattern as the reference design: one package per version, found by name at start-up, with its retirement dates in the package. It needs no edit outside the added folder, and it has the least wiring code. ADR-0040 closes the two gaps this review found:

- `discover_versions` raises `VersionPackageError` at start-up for a folder such as `v2x` or a package with no `router`.
- `tests/api/test_isolation.py` imports each version in a fresh process and checks which version modules load.

The guard table reads `evidence.json`, which cites the tests that existed at review time. Row 31 is due to add these two tests to it. ADR-0041 gives the NestJS loader the same start-up failure. Row 31 is due to add its tests too. ADR-0042 adds a Go isolation test, which row 31 is due to cite as well. ADR-0044 adds a Spring Boot start-up name check and isolation test.

On a compiled stack, prefer ASP.NET Core. Its namespace convention comes from the framework, and its version module is the smallest. ADR-0043 drops the fixed controller count from its convention test, so an added version needs no test edit. It also adds an isolation test and a start-up name check, which row 31 is due to cite.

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
