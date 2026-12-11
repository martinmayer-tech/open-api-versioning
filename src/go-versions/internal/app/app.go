// Package app builds the HTTP handler that serves every registered version.
package app

import (
	"net/http"

	"goversions/internal/users"
	"goversions/internal/versions"
	_ "goversions/internal/versions/all" // links every vN package, so each one registers in init()
)

// New serves every version in the process-wide registry from svc, with the
// retirement headers of each version that called versions.Retire.
func New(svc users.Service) http.Handler {
	return NewWith(versions.All(), versions.AllRetirements(), svc)
}

// NewFrom mounts each factory's handler under /api/{name}/ and passes it svc.
func NewFrom(reg versions.Registry, svc users.Service) http.Handler {
	return NewWith(reg, nil, svc)
}

// NewWith works as NewFrom. It also wraps the handler of each version in ret,
// so every response of that version carries the Deprecation and Sunset headers.
func NewWith(reg versions.Registry, ret versions.Retirements, svc users.Service) http.Handler {
	mux := http.NewServeMux()
	for _, name := range reg.Names() {
		prefix := "/api/" + name
		h := http.StripPrefix(prefix, reg[name](svc))
		if r, ok := ret[name]; ok {
			h = retiring(r, h)
		}
		mux.Handle(prefix+"/", h)
	}
	return nosniff(mux)
}

// nosniff wraps the whole mux, so its own 404 and 405 replies carry the header too (ADR-0029).
func nosniff(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		next.ServeHTTP(w, req)
	})
}

// retiring sets the headers before next runs, so error responses keep them.
func retiring(r versions.Retirement, next http.Handler) http.Handler {
	deprecation, sunset := r.Headers()
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		w.Header().Set("Deprecation", deprecation)
		w.Header().Set("Sunset", sunset)
		next.ServeHTTP(w, req)
	})
}
