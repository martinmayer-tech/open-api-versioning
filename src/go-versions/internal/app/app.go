// Package app builds the HTTP handler that serves every registered version.
package app

import (
	"fmt"
	"net/http"
	"path"
	"strings"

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

// NewWith works as NewFrom. It also marks each version in ret as retiring, so
// every response under that version's prefix carries the Deprecation and Sunset
// headers. It panics when ret names a version that reg does not hold (ADR-0042).
func NewWith(reg versions.Registry, ret versions.Retirements, svc users.Service) http.Handler {
	for name := range ret {
		if _, ok := reg[name]; !ok {
			panic(fmt.Sprintf("app: retirement names version %q, which has no registered factory", name))
		}
	}
	mux := http.NewServeMux()
	for _, name := range reg.Names() {
		prefix := "/api/" + name
		mux.Handle(prefix+"/", http.StripPrefix(prefix, reg[name](svc)))
	}
	// The host check sits inside the header wrappers, so its 400 keeps every header.
	return nosniff(retiring(ret, allowHost(mux)))
}

// nosniff wraps the whole mux, so its own 404 and 405 replies carry the header too (ADR-0029).
func nosniff(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		next.ServeHTTP(w, req)
	})
}

// retiring sets the headers of a retiring version before next runs, so error
// responses keep them. It matches the /api/{name}/ prefix that the mux mounts.
func retiring(ret versions.Retirements, next http.Handler) http.Handler {
	type pair struct{ deprecation, sunset string }
	byPrefix := make(map[string]pair, len(ret))
	for name, r := range ret {
		d, s := r.Headers()
		byPrefix["/api/"+name+"/"] = pair{d, s}
	}
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		clean := cleanPath(req.URL.Path)
		for prefix, p := range byPrefix {
			if strings.HasPrefix(clean, prefix) {
				w.Header().Set("Deprecation", p.deprecation)
				w.Header().Set("Sunset", p.sunset)
				break
			}
		}
		next.ServeHTTP(w, req)
	})
}

// cleanPath resolves dot segments the way the mux does before it redirects, and keeps
// a trailing slash. The retirement headers then follow the path the client lands on.
func cleanPath(p string) string {
	c := path.Clean("/" + p)
	if strings.HasSuffix(p, "/") && c != "/" {
		c += "/"
	}
	return c
}
