# Verification Report - 0000013-php-laravel-sunset

## What ran

- The agent copied the component at commit `0003368` to a scratch folder and linked its `vendor/` folder. It started the PHP built-in server with `public/index.php` on `127.0.0.1:18180`.
- For REQ-002 AC-2, a second scratch copy held a temporary `app/Versions/V3` folder with `routes.php` and `retirement.php`. It ran on port 18181. The repo holds no `V3` folder.
- It sent real HTTP requests with `curl`, then stopped both servers by process id. A last request to port 18180 got no connection.
- A container restart stopped the first attempt. The agent reran the whole check from fresh copies.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | `GET /api/v1/users/1` | verified | 200, body `{"id":1,"name":"Ada Lovelace"}`, `Deprecation: @1796083200`, `Sunset: Wed, 30 Jun 2027 23:59:59 GMT` |
| REQ-001 AC-2 | `GET /api/v1/users/999` and `/api/v1/users/abc` | verified | 404 and 400, both with the two headers |
| REQ-001 AC-3 | `GET /api/v2/users/1` and `/api/v9/users/1` | verified | 200 and 404, neither with a retirement header |
| REQ-002 AC-1 | `Retirement::headers()` | verified | The live v1 values match the RFC 9745 and RFC 8594 formats for the ADR-0021 dates |
| REQ-002 AC-2 | Add a `V3` folder with `retirement.php`, start, `GET /api/v3/ping` | verified | 200, body `{"version":3}`, `Deprecation: @1893456000`, `Sunset: Wed, 01 Jan 2031 00:00:00 GMT`. No other file changed |
| REQ-002 AC-3 | `GET /api/v10/users/1` and `/api/v1x/users/1` | verified | 404 with no retirement header |

## Other observations

- `POST /api/v1/users/1` returned 405 and `HEAD /api/v1/users/1` returned 200. Both carried the two headers.
- `/api/%761/users/1` and `/api/v1/users/%31` served v1 with both headers. The router and the middleware both decode the path.
- The router matches by case, so `/API/V1/users/1` returned 404 with no header. `/api/v1` returned 404 with no header.

## NFR

- NFR-001: `LiveServerTest` keeps its p95 assertion under 50 ms, and it passed in the full suite.
