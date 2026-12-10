// Package system runs the users contract against a listening server over TCP.
package system

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"slices"
	"testing"
	"time"

	"goversions/internal/app"
	"goversions/internal/users"
)

func start(t *testing.T) string {
	t.Helper()
	srv := httptest.NewServer(app.New(users.NewSeedStore()))
	t.Cleanup(srv.Close)
	return srv.URL
}

func fetch(t *testing.T, url string) (int, string) {
	t.Helper()
	res, err := http.Get(url)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		t.Fatal(err)
	}
	return res.StatusCode, string(body)
}

// Covers REQ-001 AC-1 to AC-3, REQ-002 AC-1 to AC-3, REQ-003 AC-2.
func TestContractOverTCP(t *testing.T) {
	base := start(t)
	cases := []struct {
		path   string
		status int
		body   string
	}{
		{"/api/v1/users/1", 200, `{"id":1,"name":"Ada Lovelace"}`},
		{"/api/v1/users/2", 200, `{"id":2,"name":"Alan Turing"}`},
		{"/api/v2/users/1", 200, `{"id":1,"givenName":"Ada","familyName":"Lovelace"}`},
		{"/api/v2/users/2", 200, `{"id":2,"givenName":"Alan","familyName":"Turing"}`},
		{"/api/v1/users/999", 404, `{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}`},
		{"/api/v2/users/999", 404, `{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}`},
		{"/api/v1/users/abc", 400, `{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}`},
		{"/api/v2/users/abc", 400, `{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}`},
	}
	for _, c := range cases {
		status, body := fetch(t, base+c.path)
		if status != c.status || body != c.body+"\n" {
			t.Errorf("GET %s = %d %q; want %d %q", c.path, status, body, c.status, c.body)
		}
	}
	if status, _ := fetch(t, base+"/api/v9/users/1"); status != 404 {
		t.Errorf("GET /api/v9/users/1 = %d; want 404", status)
	}
}

// Covers 0000012 REQ-001 over TCP.
func TestRetirementHeadersOverTCP(t *testing.T) {
	base := start(t)
	for _, path := range []string{"/api/v1/users/1", "/api/v1/users/999", "/api/v2/users/1"} {
		res, err := http.Get(base + path)
		if err != nil {
			t.Fatal(err)
		}
		_, _ = io.Copy(io.Discard, res.Body)
		res.Body.Close()
		want := ""
		if path[5:7] == "v1" {
			want = "@1796083200"
		}
		if got := res.Header.Get("Deprecation"); got != want {
			t.Errorf("GET %s Deprecation = %q; want %q", path, got, want)
		}
	}
}

// Covers REQ-002 AC-1.
func TestV2BodyHoldsOnlyThreeFields(t *testing.T) {
	_, body := fetch(t, start(t)+"/api/v2/users/1")
	var fields map[string]any
	if err := json.Unmarshal([]byte(body), &fields); err != nil {
		t.Fatal(err)
	}
	if len(fields) != 3 {
		t.Errorf("v2 body has %d fields; want 3: %v", len(fields), fields)
	}
}

// Covers NFR-001.
func TestLatencyP95(t *testing.T) {
	base := start(t)
	durations := make([]time.Duration, 0, 100)
	for i := range 100 {
		path := []string{"/api/v1/users/1", "/api/v2/users/2"}[i%2]
		began := time.Now()
		if status, _ := fetch(t, base+path); status != 200 {
			t.Fatalf("GET %s = %d", path, status)
		}
		durations = append(durations, time.Since(began))
	}
	slices.Sort(durations)
	p95 := durations[94]
	t.Logf("p95 = %s", p95)
	if p95 >= 50*time.Millisecond {
		t.Errorf("p95 = %s; want under 50ms", p95)
	}
}
