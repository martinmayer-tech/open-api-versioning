// Package versions holds the registry that each vN package joins in init() (ADR-0008).
package versions

import (
	"fmt"
	"net/http"
	"regexp"
	"slices"
	"strconv"

	"goversions/internal/users"
)

// Factory builds the routes of one major version from the shared users.Service.
type Factory func(users.Service) http.Handler

// Registry maps a version name such as "v1" to its Factory.
type Registry map[string]Factory

// namePattern takes v, then 1 to 9, then digits, so v0 and v01 never register.
var namePattern = regexp.MustCompile(`^v[1-9][0-9]*$`)

// Register stores f under name. It panics on a bad name, a duplicate, or a nil factory.
func (r Registry) Register(name string, f Factory) {
	if !namePattern.MatchString(name) {
		panic(fmt.Sprintf("versions: name %q does not match %s", name, namePattern))
	}
	if f == nil {
		panic(fmt.Sprintf("versions: nil factory for %s", name))
	}
	if _, dup := r[name]; dup {
		panic(fmt.Sprintf("versions: %s registered twice", name))
	}
	r[name] = f
}

// Names returns the registered names in numeric order: v2 before v10.
func (r Registry) Names() []string {
	names := make([]string, 0, len(r))
	for name := range r {
		names = append(names, name)
	}
	slices.SortFunc(names, func(a, b string) int { return number(a) - number(b) })
	return names
}

func number(name string) int {
	n, _ := strconv.Atoi(name[1:])
	return n
}

var defaultRegistry = Registry{}

// Register adds a version to the process-wide registry. Call it from init().
func Register(name string, f Factory) { defaultRegistry.Register(name, f) }

// All returns a copy of the process-wide registry.
func All() Registry {
	out := make(Registry, len(defaultRegistry))
	for k, v := range defaultRegistry {
		out[k] = v
	}
	return out
}
