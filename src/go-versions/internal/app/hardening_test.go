package app

import (
	"net/http/httptest"
	"testing"

	"goversions/internal/users"
)

// 0000026 REQ-001 AC-1: every response carries nosniff, the mux 404 and 405 included.
func TestEveryResponseCarriesNosniff(t *testing.T) {
	h := New(users.NewSeedStore())
	cases := []struct {
		method, path string
		status       int
	}{
		{"GET", "/api/v1/users/1", 200},
		{"GET", "/api/v2/users/abc", 400},
		{"GET", "/api/v1/users/999", 404},
		{"GET", "/api/v9/users/1", 404},
		{"GET", "/nothing", 404},
		{"POST", "/api/v1/users/1", 405},
	}
	for _, c := range cases {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(c.method, c.path, nil))
		if rec.Code != c.status {
			t.Errorf("%s %s = %d; want %d", c.method, c.path, rec.Code, c.status)
		}
		if got := rec.Header().Get("X-Content-Type-Options"); got != "nosniff" {
			t.Errorf("%s %s nosniff = %q", c.method, c.path, got)
		}
	}
}
