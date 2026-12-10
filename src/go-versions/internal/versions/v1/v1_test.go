package v1

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"goversions/internal/users"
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
