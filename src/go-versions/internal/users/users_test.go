package users

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

// Covers REQ-001, REQ-002 (seed).
func TestSeedStoreHoldsTwoUsers(t *testing.T) {
	store := NewSeedStore()
	cases := map[int]User{
		1: {ID: 1, GivenName: "Ada", FamilyName: "Lovelace"},
		2: {ID: 2, GivenName: "Alan", FamilyName: "Turing"},
	}
	for id, want := range cases {
		got, ok := store.Get(id)
		if !ok || got != want {
			t.Errorf("Get(%d) = %+v, %v; want %+v, true", id, got, ok, want)
		}
	}
	if _, ok := store.Get(999); ok {
		t.Error("Get(999) found a user; want none")
	}
}

type shape struct {
	ID int `json:"id"`
}

func serve(t *testing.T, path string) *httptest.ResponseRecorder {
	t.Helper()
	h := Handler(NewSeedStore(), func(u User) any { return shape{ID: u.ID} })
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
	return rec
}

// Covers REQ-001 AC-1, REQ-002 AC-1 (shared handler).
func TestHandlerRendersKnownUser(t *testing.T) {
	rec := serve(t, "/users/2")
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d; want 200", rec.Code)
	}
	if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
		t.Errorf("Content-Type = %q; want application/json", ct)
	}
	if body := rec.Body.String(); body != "{\"id\":2}\n" {
		t.Errorf("body = %q", body)
	}
}

// Covers REQ-001 AC-2, REQ-002 AC-2.
func TestHandlerReturnsNotFoundBody(t *testing.T) {
	rec := serve(t, "/users/999")
	if rec.Code != http.StatusNotFound {
		t.Fatalf("status = %d; want 404", rec.Code)
	}
	var body ErrorBody
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if body.Error.Code != "USER_NOT_FOUND" || body.Error.Message != "No user has id 999." {
		t.Errorf("body = %+v", body)
	}
}

// Covers REQ-001 AC-3, REQ-002 AC-3.
func TestHandlerRejectsNonIntegerID(t *testing.T) {
	for _, path := range []string{"/users/abc", "/users/1.5"} {
		rec := serve(t, path)
		if rec.Code != http.StatusBadRequest {
			t.Errorf("%s status = %d; want 400", path, rec.Code)
		}
		var body ErrorBody
		if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil || body.Error.Code != "INVALID_ID" {
			t.Errorf("%s body = %q", path, rec.Body.String())
		}
	}
}

// Covers REQ-001, REQ-002 (GET only).
func TestHandlerRejectsOtherMethods(t *testing.T) {
	h := Handler(NewSeedStore(), func(u User) any { return u })
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/users/1", nil))
	if rec.Code != http.StatusMethodNotAllowed {
		t.Errorf("status = %d; want 405", rec.Code)
	}
}

// 0000026 REQ-001 AC-2: the INVALID_ID message quotes at most 64 bytes of the id.
func TestInvalidIDEchoIsCapped(t *testing.T) {
	long := strings.Repeat("a", 200)
	rec := httptest.NewRecorder()
	Handler(NewSeedStore(), func(u User) any { return u }).ServeHTTP(rec, httptest.NewRequest("GET", "/users/"+long, nil))
	want := `{"error":{"code":"INVALID_ID","message":"The id \"` + strings.Repeat("a", 64) + `...\" is not a whole number from 1 to 2147483647."}}` + "\n"
	if rec.Code != 400 || rec.Body.String() != want {
		t.Errorf("got %d %q; want 400 %q", rec.Code, rec.Body.String(), want)
	}
}

// 0000038 REQ-002 AC-1: an id is [1-9][0-9]* and at most 2147483647.
func TestParseID(t *testing.T) {
	cases := []struct {
		raw  string
		want int
		ok   bool
	}{
		{"1", 1, true},
		{"42", 42, true},
		{"2147483647", 2147483647, true},
		{"0", 0, false},
		{"01", 0, false},
		{"001", 0, false},
		{"+1", 0, false},
		{"-1", 0, false},
		{" 1", 0, false},
		{"1 ", 0, false},
		{"", 0, false},
		{"2147483648", 0, false},
		{"9999999999", 0, false},
		{strings.Repeat("9", 400), 0, false},
		{"١", 0, false},
		{"1٢", 0, false},
		{"1e3", 0, false},
		{"0x1", 0, false},
	}
	for _, c := range cases {
		got, ok := ParseID(c.raw)
		if got != c.want || ok != c.ok {
			t.Errorf("ParseID(%q) = %d, %v; want %d, %v", c.raw, got, ok, c.want, c.ok)
		}
	}
}

// 0000038 REQ-002 AC-1: a non-canonical id gets 400 INVALID_ID with the range message.
func TestHandlerRejectsNonCanonicalID(t *testing.T) {
	for _, raw := range []string{"+1", "001", "0", "2147483648"} {
		rec := serve(t, "/users/"+raw)
		want := `{"error":{"code":"INVALID_ID","message":"The id \"` + raw + `\" is not a whole number from 1 to 2147483647."}}` + "\n"
		if rec.Code != 400 || rec.Body.String() != want {
			t.Errorf("%s: got %d %q; want 400 %q", raw, rec.Code, rec.Body.String(), want)
		}
	}
}

// 0000038 REQ-001 AC-1: WriteError writes the shared envelope.
func TestWriteError(t *testing.T) {
	rec := httptest.NewRecorder()
	WriteError(rec, http.StatusBadRequest, "HOST_NOT_ALLOWED", "No.")
	want := `{"error":{"code":"HOST_NOT_ALLOWED","message":"No."}}` + "\n"
	if rec.Code != 400 || rec.Body.String() != want || rec.Header().Get("Content-Type") != "application/json" {
		t.Errorf("got %d %q %v", rec.Code, rec.Body.String(), rec.Header())
	}
}
