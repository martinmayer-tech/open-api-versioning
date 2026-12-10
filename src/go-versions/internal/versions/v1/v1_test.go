package v1

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"goversions/internal/users"
	"goversions/internal/versions"
)

// Covers REQ-001 AC-1.
func TestKnownUserInV1Shape(t *testing.T) {
	rec := httptest.NewRecorder()
	New(users.NewSeedStore()).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/users/1", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d; want 200", rec.Code)
	}
	if got := rec.Body.String(); got != "{\"id\":1,\"name\":\"Ada Lovelace\"}\n" {
		t.Errorf("body = %q", got)
	}
}

// Covers 0000012 REQ-002 AC-1: v1 declares the ADR-0021 dates in init().
func TestV1DeclaresItsRetirement(t *testing.T) {
	r, ok := versions.AllRetirements()["v1"]
	if !ok {
		t.Fatal("v1 did not call versions.Retire")
	}
	dep, sun := r.Headers()
	if dep != "@1796083200" || sun != "Wed, 30 Jun 2027 23:59:59 GMT" {
		t.Errorf("v1 headers = %q, %q", dep, sun)
	}
}
