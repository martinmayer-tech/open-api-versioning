package app

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"

	"goversions/internal/users"
	"goversions/internal/versions"
)

type fakeService struct{}

func (fakeService) Get(id int) (users.User, bool) {
	return users.User{ID: id, GivenName: "Fake", FamilyName: "Person"}, true
}

func get(t *testing.T, h http.Handler, path string) (int, map[string]any) {
	t.Helper()
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
	var body map[string]any
	_ = json.Unmarshal(rec.Body.Bytes(), &body)
	return rec.Code, body
}

// Covers REQ-003 AC-1.
func TestNewFromMountsEachFactoryUnderItsPrefix(t *testing.T) {
	reg := map[string]versions.Factory{
		"v3": func(svc users.Service) http.Handler {
			return users.Handler(svc, func(u users.User) any { return map[string]any{"v3id": u.ID} })
		},
	}
	code, body := get(t, NewFrom(reg, fakeService{}), "/api/v3/users/7")
	if code != http.StatusOK || body["v3id"] != float64(7) {
		t.Errorf("GET /api/v3/users/7 = %d %v", code, body)
	}
}

// Covers REQ-003 AC-2.
func TestUnknownVersionReturns404(t *testing.T) {
	code, _ := get(t, New(users.NewSeedStore()), "/api/v9/users/1")
	if code != http.StatusNotFound {
		t.Errorf("status = %d; want 404", code)
	}
}

// Covers REQ-001 AC-1, REQ-002 AC-1.
func TestNewMountsV1AndV2(t *testing.T) {
	h := New(users.NewSeedStore())
	for _, path := range []string{"/api/v1/users/1", "/api/v2/users/1"} {
		if code, _ := get(t, h, path); code != http.StatusOK {
			t.Errorf("GET %s = %d; want 200", path, code)
		}
	}
}

// Covers REQ-003 AC-3.
func TestOneFakeServiceServesEveryVersion(t *testing.T) {
	h := New(fakeService{})
	_, v1 := get(t, h, "/api/v1/users/1")
	_, v2 := get(t, h, "/api/v2/users/1")
	if v1["name"] != "Fake Person" {
		t.Errorf("v1 body = %v", v1)
	}
	if v2["givenName"] != "Fake" || v2["familyName"] != "Person" {
		t.Errorf("v2 body = %v", v2)
	}
}

// Covers REQ-003 AC-2.
func TestUnknownVersionOverTCPReturns404(t *testing.T) {
	srv := httptest.NewServer(New(users.NewSeedStore()))
	defer srv.Close()
	res, err := http.Get(srv.URL + "/api/v9/users/1")
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	_, _ = io.Copy(io.Discard, res.Body)
	if res.StatusCode != http.StatusNotFound {
		t.Errorf("status = %d; want 404", res.StatusCode)
	}
}
