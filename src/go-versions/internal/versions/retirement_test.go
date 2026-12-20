package versions

import (
	"strings"
	"testing"
	"time"
)

var (
	deprecated = time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC)
	sunset     = time.Date(2027, 6, 30, 23, 59, 59, 0, time.UTC)
)

func mustPanic(t *testing.T, what string, f func()) {
	t.Helper()
	defer func() {
		if recover() == nil {
			t.Errorf("%s did not panic", what)
		}
	}()
	f()
}

// Covers 0000012 REQ-002 AC-1.
func TestRetirementHeaders(t *testing.T) {
	dep, sun := Retirement{DeprecatedAt: deprecated, SunsetAt: sunset}.Headers()
	if dep != "@1796083200" {
		t.Errorf("Deprecation = %q; want @1796083200", dep)
	}
	if sun != "Wed, 30 Jun 2027 23:59:59 GMT" {
		t.Errorf("Sunset = %q", sun)
	}
}

// Covers 0000012 REQ-002 AC-1.
func TestRetirementHeadersUseUTC(t *testing.T) {
	berlin := time.FixedZone("CET", 3600)
	r := Retirement{DeprecatedAt: deprecated.In(berlin), SunsetAt: sunset.In(berlin)}
	if _, sun := r.Headers(); sun != "Wed, 30 Jun 2027 23:59:59 GMT" {
		t.Errorf("Sunset = %q", sun)
	}
}

// Covers 0000012 REQ-002.
func TestRetireStoresRetirement(t *testing.T) {
	r := Retirements{}
	want := Retirement{DeprecatedAt: deprecated, SunsetAt: sunset}
	r.Retire("v3", want)
	if r["v3"] != want {
		t.Errorf("r[v3] = %v; want %v", r["v3"], want)
	}
}

// Covers 0000012 REQ-002.
func TestRetirePanicsOnBadInput(t *testing.T) {
	good := Retirement{DeprecatedAt: deprecated, SunsetAt: sunset}
	mustPanic(t, "bad name", func() { Retirements{}.Retire("V1", good) })
	mustPanic(t, "zero time", func() { Retirements{}.Retire("v1", Retirement{SunsetAt: sunset}) })
	mustPanic(t, "sunset before deprecation", func() {
		Retirements{}.Retire("v1", Retirement{DeprecatedAt: sunset, SunsetAt: deprecated})
	})
	mustPanic(t, "equal times", func() {
		Retirements{}.Retire("v1", Retirement{DeprecatedAt: sunset, SunsetAt: sunset})
	})
	r := Retirements{}
	r.Retire("v1", good)
	mustPanic(t, "duplicate", func() { r.Retire("v1", good) })
}

// Covers 0000012 REQ-002.
func TestPackageRetireAndAllRetirementsReturnACopy(t *testing.T) {
	Retire("v9999", Retirement{DeprecatedAt: deprecated, SunsetAt: sunset})
	t.Cleanup(func() { delete(defaultRetirements, "v9999") })
	all := AllRetirements()
	if _, ok := all["v9999"]; !ok {
		t.Fatal("AllRetirements() lacks v9999")
	}
	delete(all, "v9999")
	if _, ok := AllRetirements()["v9999"]; !ok {
		t.Error("AllRetirements() returned the live map, not a copy")
	}
}

// 0000038 security review: the Retire panic names the real name rule.
func TestRetirePanicNamesTheRule(t *testing.T) {
	defer func() {
		msg, _ := recover().(string)
		if !strings.Contains(msg, "^v[1-9][0-9]*$") {
			t.Errorf("panic = %q; want it to name ^v[1-9][0-9]*$", msg)
		}
	}()
	Retirements{}.Retire("v0", Retirement{DeprecatedAt: deprecated, SunsetAt: sunset})
}
