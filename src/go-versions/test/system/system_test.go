// Package system runs the users contract against a listening server over TCP.
package system

import (
	"bufio"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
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
		{"/api/v1/users/abc", 400, `{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not a whole number from 1 to 2147483647."}}`},
		{"/api/v2/users/abc", 400, `{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not a whole number from 1 to 2147483647."}}`},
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

// rawStatus sends raw bytes to the server at base and returns the status line.
func rawStatus(t *testing.T, base, request string) string {
	t.Helper()
	conn, err := net.Dial("tcp", strings.TrimPrefix(base, "http://"))
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	_ = conn.SetDeadline(time.Now().Add(5 * time.Second))
	if _, err := io.WriteString(conn, request); err != nil {
		t.Fatal(err)
	}
	line, err := bufio.NewReader(conn).ReadString('\n')
	if err != nil {
		t.Fatal(err)
	}
	return strings.TrimSpace(line)
}

// 0000038 REQ-001 AC-3: an absolute-form target with a foreign authority gets 400.
func TestAbsoluteFormTargetGets400(t *testing.T) {
	base := start(t)
	got := rawStatus(t, base, "GET http://attacker.example/api/v1/users/1 HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n")
	if got != "HTTP/1.1 400 Bad Request" {
		t.Errorf("status line = %q; want 400", got)
	}
}

// 0000038 REQ-001: a request with two Host headers gets 400.
func TestTwoHostHeadersGet400(t *testing.T) {
	base := start(t)
	got := rawStatus(t, base, "GET /api/v1/users/1 HTTP/1.1\r\nHost: localhost\r\nHost: attacker.example\r\nConnection: close\r\n\r\n")
	if !strings.HasPrefix(got, "HTTP/1.1 400") {
		t.Errorf("status line = %q; want 400", got)
	}
}

// 0000038 REQ-001 AC-1: a foreign Host over TCP gets the JSON 400.
func TestForeignHostOverTCP(t *testing.T) {
	base := start(t)
	req, err := http.NewRequest(http.MethodGet, base+"/api/v1/users/1", nil)
	if err != nil {
		t.Fatal(err)
	}
	req.Host = "attacker.example"
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	body, _ := io.ReadAll(res.Body)
	want := `{"error":{"code":"HOST_NOT_ALLOWED","message":"The Host header is not a loopback name."}}` + "\n"
	if res.StatusCode != 400 || string(body) != want || res.Header.Get("X-Content-Type-Options") != "nosniff" {
		t.Errorf("got %d %q %v", res.StatusCode, body, res.Header)
	}
}
