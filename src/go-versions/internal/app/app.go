// Package app builds the HTTP handler that serves every registered version.
package app

import (
	"net/http"

	"goversions/internal/users"
	"goversions/internal/versions"
	_ "goversions/internal/versions/all" // links every vN package, so each one registers in init()
)

// New serves every version in the process-wide registry from svc.
func New(svc users.Service) http.Handler {
	return NewFrom(versions.All(), svc)
}

// NewFrom mounts each factory's handler under /api/{name}/ and passes it svc.
func NewFrom(reg versions.Registry, svc users.Service) http.Handler {
	mux := http.NewServeMux()
	for _, name := range reg.Names() {
		prefix := "/api/" + name
		mux.Handle(prefix+"/", http.StripPrefix(prefix, reg[name](svc)))
	}
	return mux
}
