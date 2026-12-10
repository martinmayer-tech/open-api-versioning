# Design - 0000003-go-versions

## Feature
- Problem: A developer needs a working Go example that serves two major API versions side by side, with no coupling between versions.
- Adoption mode: standard-iterative (signal: `src/` beside archive 0000002)
- Feature ID: 0000003-go-versions
- Version: 0.3.0 (minor bump from 0.2.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field
  - US-002: As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName`
  - US-003: As a developer, I add a `vN` package and run `go generate`, so that the app serves `/api/vN/` with no hand edit elsewhere
- Acceptance criteria confirmed: 5
- Constraints: no version package imports another. Each version has its own package folder.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). Synthetic data, public classification.
- Data privacy: no regulated data
- Observability: standard defaults (`log` package start-up line)
- Cost boundary: not constrained

## Engineering Layer
- Stack: none / Go 1.27 with the standard library `net/http` / none / none / none / none / local process / GitHub Actions / Build target: local
- Components: `go-versions`: serves the users contract in v1 and v2 from one Go binary
- Data ownership: `go-versions` owns its in-memory user seed
- Deployment: one local Go process
- API versioning: `internal/versions` holds a registry of `Factory` functions keyed by `vN`. Each `internal/versions/vN` package calls `versions.Register` in `init()`. `internal/versions/all` holds a generated file of blank imports, written by `go generate` from the folder list. `app.New(svc users.Service)` builds one `http.ServeMux` and mounts each factory's handler under `/api/vN/`. Each factory receives the `users.Service` interface, so a test passes a fake.

## Component Paths
- src/go-versions/
- docs/
- plan/
- .github/workflows/
- product.yml

## Scope
- In: v1 and v2 users endpoints, `init()` self-registration, generated import list, one injected service interface, CI job
- Out: auth, rate limiting, writes, persistence, pagination, header or media-type versioning, OpenAPI UI
- Deferred: `Deprecation` and `Sunset` headers (backlog 0000008). They block nothing.

## Assumptions
- Go 1.27 stays a supported toolchain in CI through `actions/setup-go` - impact if wrong: CI pins a newer patch. P4 moved the design from Go 1.24, which had passed end of life

## Risks
- A stale generated import file hides a new version. Likelihood medium, impact medium. Mitigation: a test compares the generated file with the folder list.
- The host blocks `go.dev`, so the latest Go release is unknown. Likelihood high, impact low. Outcome: CI showed Go 1.26 and later exist, so P4 moved the module to Go 1.27.

## Dependencies
- Upstream: none
- Downstream: none
- Approved dependencies: Go standard library only. `golang.org/x/vuln/cmd/govulncheck` runs in CI as a tool, outside `go.mod`.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - v1-users-endpoint | ravintio-implement | TDD loop for one handler and its response shape |
| REQ-002 - v2-users-endpoint | ravintio-implement | TDD loop for one handler and its response shape |
| REQ-003 - version-self-registration | ravintio-implement | TDD loop for the registry, the generator, and the app builder |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 12:54 PM UTC
