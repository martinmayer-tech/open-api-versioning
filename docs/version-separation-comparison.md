# Version Separation Comparison

The FastAPI prototype separates major API versions most cleanly and is the easiest of the seven to maintain and govern. It has the lowest rank sum, 10. NestJS follows with 13 and ASP.NET Core with 14. Go comes last with 23.

`version-separation-metrics` measures each prototype from its code and from the cited facts in `src/version-separation-metrics/evidence.json` (ADR-0037). CI runs `node src/version-separation-metrics/cli.mjs --check`, so the table below fails the build when it differs from the code.

## Ranking

Each cell shows the value, then the rank in brackets. Lower is better on every criterion. Ties share the lower rank. The rank sum adds the six ranks. A tie on the rank sum goes to fewer add-a-version steps, then fewer central references.

<!-- metrics:start -->
| Place | Prototype | Central refs | Wiring lines | v2 module lines | Retirement outside v1 | Add-a-version steps | Missing guards | Rank sum |
|---|---|---|---|---|---|---|---|---|
| 1 | `python-fastapi-versions` | 0 (1) | 47 (1) | 20 (4) | 0 (1) | 0 (1) | 1 (2) | 10 |
| 2 | `typescript-nestjs-versions` | 0 (1) | 92 (3) | 26 (5) | 0 (1) | 0 (1) | 1 (2) | 13 |
| 3 | `dotnet-aspnet-versions` | 0 (1) | 88 (2) | 16 (1) | 0 (1) | 1 (4) | 2 (5) | 14 |
| 4 | `php-laravel-versions` | 0 (1) | 108 (4) | 19 (3) | 0 (1) | 0 (1) | 2 (5) | 15 |
| 5 | `rust-axum-versions` | 0 (1) | 150 (6) | 28 (7) | 0 (1) | 1 (4) | 0 (1) | 20 |
| 6 | `java-spring-versions` | 0 (1) | 140 (5) | 27 (6) | 0 (1) | 1 (4) | 2 (5) | 22 |
| 7 | `go-versions` | 2 (7) | 174 (7) | 17 (2) | 0 (1) | 1 (4) | 1 (2) | 23 |
<!-- metrics:end -->

## Criteria

### Central references

Code lines outside the version folders that name a version, such as `v1`. A central reference is a line that someone must edit when a version comes or goes. Comment lines do not count.

- Only Go has any: `internal/versions/all/all_gen.go` imports `v1` and `v2` by path. A generator writes the file, but the repo commits it, and a stale copy hides an added version.
- The other six find their versions at start-up or build time, so no committed code lists them.

### Wiring size

Code lines outside the version folders that find, register, or mount versions, or add the retirement headers. `evidence.json` cites each file and, where a file also holds other code, the exact line ranges. Less wiring means less custom code to own.

- FastAPI needs 47 lines: `discover_versions` in `app/main.py` and the `Retirement` type.
- Go needs 174 lines, as it adds a registry, a generator, and its command.
- axum needs 150 lines. Rust has no run-time reflection, so a build script writes the module list.

### Version module size

Code lines in the v2 folder, the version with no retirement. A smaller module means less boilerplate to copy for each added version.

- ASP.NET Core has the smallest module, 16 lines: one controller and one record.
- axum has the largest, 28 lines. Each file repeats the imports, the handler, and the trait implementation.

### Retirement locality

Whether the v1 folder itself declares the v1 deprecation and sunset dates. All seven do, so this criterion does not separate them. It stays in the table so that a regression shows.

### Add-a-version steps

The edits outside the added folder, plus any extra command, that a third version needs. Each step cites a file.

- FastAPI, NestJS, and Laravel need none.
- Go needs `go generate`, as its README states.
- ASP.NET Core, Spring Boot, and axum each need one test edit. A convention test asserts the exact count or list of versions: `ConventionTests.cs`, `ConventionTest.java`, and `tests/convention.rs`.
- Every prototype also needs its OpenAPI spec and its per-version tests updated. Those steps are the same for all seven, so the count leaves them out.

### Guard rails

The count of three guard kinds that no cited test proves. The three kinds:

1. An added version folder joins with no central edit.
2. Version modules do not import each other.
3. A badly named version fails loudly instead of passing in silence.

axum proves all three. FastAPI and NestJS prove the first two. Go proves the first and third. ASP.NET Core, Spring Boot, and Laravel prove only the first.

## Recommendation

Use the FastAPI pattern as the reference design: one package per version, found by name at start-up, with its retirement dates in the package. It needs no edit outside the added folder and the least wiring code. Close two gaps before you adopt it:

- `discover_versions` skips a folder such as `v2x` or a package with no `router` and gives no warning. Make it fail at start-up, as axum's build script does.
- The isolation test looks for the text `app.api.vN`, so a relative import between versions passes it. Check the import graph instead.

On a compiled stack, prefer ASP.NET Core. Its namespace convention comes from the framework, and its version module is the smallest. Drop the fixed controller count from its convention test, so that an added version needs no test edit.

Avoid the Go pattern where a team adds versions often. The generated import list and its extra command make it the costliest to govern.

## Per-prototype notes

| Prototype | How a version joins | Main maintenance risk |
|-----------|---------------------|-----------------------|
| FastAPI | `pkgutil` finds `app/api/vN` packages | A stray `vN` folder goes live, and the app skips a malformed one with no warning |
| NestJS | A loader `require`s `src/versions/vN/version.module` | The controller repeats its version number by hand |
| ASP.NET Core | `VersionByNamespaceConvention` reads `Api.Versions.VN` | A controller outside a `VN` namespace gets no route, with no warning |
| Laravel | A service provider globs `app/Versions/V*/routes.php` | The provider skips a folder with no `routes.php` and gives no warning |
| axum | `build.rs` writes the module list from `src/versions/vN.rs` | The version list exists only in build output |
| Spring Boot | A custom handler mapping reads the `versions.vN` package | It overrides a protected Spring method that a minor release may change |
| Go | Each `vN` package registers in `init()`, linked by a generated file | A missed `go generate` hides an added version, though a test catches it |

## Limits of the method

- The measures are static. They miss run-time costs such as start-up scan time.
- The comment filter works per line. A block comment line with no leading marker counts as code.
- Rank sums weigh every criterion the same. A team that values one criterion more should read its column.
- The manual facts in `evidence.json` can go stale while their files still exist. Review them when a prototype changes its version mechanism.
