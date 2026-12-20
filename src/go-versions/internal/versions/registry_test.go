package versions

import (
	"fmt"
	"net/http"
	"reflect"
	"strings"
	"testing"

	"goversions/internal/users"
)

func stub(users.Service) http.Handler { return http.NotFoundHandler() }

// Covers REQ-003.
func TestRegisterStoresFactory(t *testing.T) {
	r := Registry{}
	r.Register("v10", stub)
	r.Register("v2", stub)
	if got := r.Names(); !reflect.DeepEqual(got, []string{"v2", "v10"}) {
		t.Errorf("Names() = %v; want [v2 v10]", got)
	}
}

// Covers REQ-003 AC-2.
func TestRegisterPanicsOnBadName(t *testing.T) {
	for _, name := range []string{"", "v", "v0", "v01", "v007", "V1", "v1a", "version1", "1", "v-1"} {
		t.Run(name, func(t *testing.T) {
			defer func() {
				msg, _ := recover().(string)
				if msg == "" {
					t.Fatalf("Register(%q) did not panic", name)
				}
				if !strings.Contains(msg, fmt.Sprintf("%q", name)) {
					t.Errorf("panic %q does not name %q", msg, name)
				}
			}()
			Registry{}.Register(name, stub)
		})
	}
}

// Covers REQ-003 AC-2.
func TestRegisterAcceptsCanonicalNames(t *testing.T) {
	for _, name := range []string{"v1", "v9", "v10", "v100"} {
		Registry{}.Register(name, stub)
	}
}

// Covers REQ-003.
func TestRegisterPanicsOnDuplicate(t *testing.T) {
	r := Registry{}
	r.Register("v1", stub)
	defer func() {
		if recover() == nil {
			t.Error("second Register(v1) did not panic")
		}
	}()
	r.Register("v1", stub)
}

// Covers REQ-003.
func TestRegisterPanicsOnNilFactory(t *testing.T) {
	defer func() {
		if recover() == nil {
			t.Error("Register with a nil factory did not panic")
		}
	}()
	Registry{}.Register("v1", nil)
}

// Covers REQ-003.
func TestPackageRegisterAndAllReturnACopy(t *testing.T) {
	Register("v9999", stub)
	t.Cleanup(func() { delete(defaultRegistry, "v9999") })
	all := All()
	if _, ok := all["v9999"]; !ok {
		t.Fatal("All() lacks v9999")
	}
	delete(all, "v9999")
	if _, ok := All()["v9999"]; !ok {
		t.Error("All() returned the live map, not a copy")
	}
}
