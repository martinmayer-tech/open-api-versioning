package app

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"goversions/internal/users"
	"goversions/internal/versions"
)

type fakeService struct{}

func (fakeService) Get(id int) (users.User, bool) {
	return users.User{ID: id, GivenName: "Fake", FamilyName: "Person"}, true
}

// localRequest builds a request with an allowed Host, since httptest uses example.com.
func localRequest(method, path string) *http.Request {
	req := httptest.NewRequest(method, path, nil)
	req.Host = "localhost"
	return req
}

func get(t *testing.T, h http.Handler, path string) (int, map[string]any) {
	t.Helper()
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, localRequest(http.MethodGet, path))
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

func headers(t *testing.T, h http.Handler, method, path string) (int, http.Header) {
	t.Helper()
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, localRequest(method, path))
	return rec.Code, rec.Header()
}

// Covers 0000012 REQ-001 AC-1 and AC-2.
func TestV1ResponsesCarryRetirementHeaders(t *testing.T) {
	h := New(users.NewSeedStore())
	cases := []struct {
		method, path string
		status       int
	}{
		{http.MethodGet, "/api/v1/users/1", 200},
		{http.MethodGet, "/api/v1/users/999", 404},
		{http.MethodGet, "/api/v1/users/abc", 400},
		{http.MethodPost, "/api/v1/users/1", 405},
		{http.MethodGet, "/api/v1/nothing", 404},
	}
	for _, c := range cases {
		code, h := headers(t, h, c.method, c.path)
		if code != c.status {
			t.Errorf("%s %s = %d; want %d", c.method, c.path, code, c.status)
		}
		if got := h.Get("Deprecation"); got != "@1796083200" {
			t.Errorf("%s %s Deprecation = %q", c.method, c.path, got)
		}
		if got := h.Get("Sunset"); got != "Wed, 30 Jun 2027 23:59:59 GMT" {
			t.Errorf("%s %s Sunset = %q", c.method, c.path, got)
		}
	}
}

// Covers 0000012 REQ-001 AC-3 and REQ-002 AC-3.
func TestOtherVersionsCarryNoRetirementHeader(t *testing.T) {
	h := New(users.NewSeedStore())
	for _, path := range []string{"/api/v2/users/1", "/api/v2/users/999", "/api/v9/users/1", "/api/v10/users/1", "/api/v1x/users/1"} {
		_, hdr := headers(t, h, http.MethodGet, path)
		if hdr.Get("Deprecation") != "" || hdr.Get("Sunset") != "" {
			t.Errorf("GET %s carries a retirement header: %v", path, hdr)
		}
	}
}

// Covers 0000012 REQ-002 AC-2.
func TestNewWithAddsDeclaredRetirement(t *testing.T) {
	v3 := func(svc users.Service) http.Handler {
		return users.Handler(svc, func(u users.User) any { return map[string]any{"v3id": u.ID} })
	}
	reg := versions.Registry{"v3": v3, "v4": v3}
	ret := versions.Retirements{}
	ret.Retire("v3", versions.Retirement{
		DeprecatedAt: time.Date(2030, 1, 1, 0, 0, 0, 0, time.UTC),
		SunsetAt:     time.Date(2031, 1, 1, 0, 0, 0, 0, time.UTC),
	})
	h := NewWith(reg, ret, fakeService{})
	code, hdr := headers(t, h, http.MethodGet, "/api/v3/users/7")
	if code != 200 || hdr.Get("Deprecation") != "@1893456000" || hdr.Get("Sunset") != "Wed, 01 Jan 2031 00:00:00 GMT" {
		t.Errorf("GET /api/v3/users/7 = %d %v", code, hdr)
	}
	if _, hdr := headers(t, h, http.MethodGet, "/api/v4/users/7"); hdr.Get("Deprecation") != "" {
		t.Errorf("v4 carries a retirement header: %v", hdr)
	}
}

// 0000038 GO-04: a retirement with no registered factory panics and names the version.
func TestNewWithPanicsOnUnregisteredRetirement(t *testing.T) {
	ret := versions.Retirements{}
	ret.Retire("v7", versions.Retirement{
		DeprecatedAt: time.Date(2030, 1, 1, 0, 0, 0, 0, time.UTC),
		SunsetAt:     time.Date(2031, 1, 1, 0, 0, 0, 0, time.UTC),
	})
	defer func() {
		msg := fmt.Sprint(recover())
		if !strings.Contains(msg, `"v7"`) {
			t.Errorf("panic = %q; want it to name \"v7\"", msg)
		}
	}()
	NewWith(versions.Registry{}, ret, fakeService{})
}

// 0000038 security review: the retirement headers follow the cleaned path, so a
// dot segment cannot carry v1 headers onto a redirect to v2.
func TestRetirementHeadersFollowCleanedPath(t *testing.T) {
	h := New(users.NewSeedStore())
	cases := map[string]bool{
		"/api/v1/../v2/users/1": false,
		"/api/v2/../v1/users/1": true,
		"/api/v1/./users/1":     true,
		"/api/v2/../v1/":        true,
	}
	for path, want := range cases {
		_, hdr := headers(t, h, http.MethodGet, path)
		if got := hdr.Get("Deprecation") != ""; got != want {
			t.Errorf("GET %s carries Deprecation = %v; want %v", path, got, want)
		}
	}
}
