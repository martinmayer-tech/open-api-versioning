package app

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"goversions/internal/users"
)

// 0000038 REQ-001: the allowed hosts are the loopback names with an optional port.
func TestAllowedHost(t *testing.T) {
	cases := []struct {
		host string
		ok   bool
	}{
		{"localhost", true},
		{"LOCALHOST", true},
		{"LocalHost:8080", true},
		{"127.0.0.1", true},
		{"127.0.0.1:1", true},
		{"127.0.0.1:65535", true},
		{"[::1]", true},
		{"[::1]:8080", true},
		{"", false},
		{"attacker.example", false},
		{"attacker.example:8080", false},
		{"localhost.", false},
		{"localhost.:8080", false},
		{"localhost.attacker.example", false},
		{"127.0.0.2", false},
		{"127.1", false},
		{"::1", false},
		{"[::1", false},
		{"[0:0:0:0:0:0:0:1]", false},
		{"[::1]8080", false},
		{"localhost:", false},
		{"localhost:0", false},
		{"localhost:08080", false},
		{"localhost:65536", false},
		{"localhost:99999999999999999999", false},
		{"localhost:+80", false},
		{"localhost:-1", false},
		{"localhost:8080:80", false},
		{"localhost: 80", false},
		{"user@localhost", false},
		{"user:pw@localhost:8080", false},
		{"[::1]:0", false},
		{"[::1]:", false},
	}
	for _, c := range cases {
		if got := allowedHost(c.host); got != c.ok {
			t.Errorf("allowedHost(%q) = %v; want %v", c.host, got, c.ok)
		}
	}
}

func withHost(h http.Handler, method, path, host string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, path, nil)
	req.Host = host
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

// 0000038 REQ-001 AC-1: a foreign host gets the JSON 400 with nosniff and any retirement headers.
func TestForeignHostGets400(t *testing.T) {
	h := New(users.NewSeedStore())
	want := `{"error":{"code":"HOST_NOT_ALLOWED","message":"The Host header is not a loopback name."}}` + "\n"
	for _, path := range []string{"/api/v1/users/1", "/api/v2/users/1", "/api/v9/users/1", "/nothing", "/api/v1"} {
		rec := withHost(h, http.MethodGet, path, "attacker.example")
		if rec.Code != http.StatusBadRequest || rec.Body.String() != want {
			t.Errorf("GET %s = %d %q", path, rec.Code, rec.Body.String())
		}
		if got := rec.Header().Get("Content-Type"); got != "application/json" {
			t.Errorf("GET %s Content-Type = %q", path, got)
		}
		if got := rec.Header().Get("X-Content-Type-Options"); got != "nosniff" {
			t.Errorf("GET %s nosniff = %q", path, got)
		}
	}
	rec := withHost(h, http.MethodGet, "/api/v1/users/1", "attacker.example")
	if rec.Header().Get("Deprecation") != "@1796083200" || rec.Header().Get("Sunset") != "Wed, 30 Jun 2027 23:59:59 GMT" {
		t.Errorf("v1 refusal lacks retirement headers: %v", rec.Header())
	}
	rec = withHost(h, http.MethodGet, "/api/v2/users/1", "attacker.example")
	if rec.Header().Get("Deprecation") != "" {
		t.Errorf("v2 refusal carries a retirement header: %v", rec.Header())
	}
}

// 0000038 REQ-001 AC-2: each loopback host reaches the v1 user.
func TestLoopbackHostsGet200(t *testing.T) {
	h := New(users.NewSeedStore())
	for _, host := range []string{"localhost:8080", "127.0.0.1", "[::1]:8080"} {
		if rec := withHost(h, http.MethodGet, "/api/v1/users/1", host); rec.Code != http.StatusOK {
			t.Errorf("Host %s = %d; want 200", host, rec.Code)
		}
	}
}
