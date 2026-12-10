package v2

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"goversions/internal/users"
)

// Covers REQ-002 AC-1.
func TestKnownUserInV2Shape(t *testing.T) {
	rec := httptest.NewRecorder()
	New(users.NewSeedStore()).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/users/1", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d; want 200", rec.Code)
	}
	if got := rec.Body.String(); got != "{\"id\":1,\"givenName\":\"Ada\",\"familyName\":\"Lovelace\"}\n" {
		t.Errorf("body = %q", got)
	}
}
